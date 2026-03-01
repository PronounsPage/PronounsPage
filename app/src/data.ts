import { parsePronouns, parsePronounGroups } from '#shared/buildPronoun.ts';
import { buildCalendar } from '#shared/calendar/calendar.ts';
import { PronounExample, NounTemplate, PronounLibrary, Person } from '#shared/classes.ts';
import { buildList } from '#shared/helpers.ts';
import { Example } from '#shared/language/examples.ts';
import type { VariantsFromBaseConverter } from '#shared/language/grammarTables.ts';
import type { NounsData } from '#shared/nouns.ts';
import type { MarkdownPost } from '#shared/types/blog.ts';
import { getLocaleForUrl, getUrlForLocale } from '~/src/domain.ts';
import type { Config } from '~~/locale/config.ts';
import type { PronounExamplesData } from '~~/locale/data.ts';
import type { Translations } from '~~/locale/translations.ts';

export const loadParseEnrichMarkdown = (filepath: string): Promise<MarkdownPost | null> => {
    return $fetch('/api/blog/markdown', { query: { path: filepath } });
};

export const getLocale = () => {
    return getLocaleForUrl(useRequestURL()) ?? '_';
};

export const loadConfig = async (locale?: string): Promise<Config> => {
    return (await import(`~~/locale/${locale ?? getLocale()}/config.suml`)).default;
};

export const loadTranslations = async (locale?: string): Promise<Translations> => {
    return (await import(`~~/locale/${locale ?? getLocale()}/translations.suml`)).default;
};

export const loadGrammarTableVariantsConverter = async (locale?: string) => {
    try {
        return (await import(`~~/locale/${locale ?? getLocale()}/language/grammarTableVariantsConverter.ts`)).default as
            VariantsFromBaseConverter;
    } catch (error) {
        return {};
    }
};

export const loadPronouns = async (config: Config) => {
    return parsePronouns(config, (await import(`~~/locale/${getLocale()}/pronouns/pronouns.tsv`)).default);
};

export const loadPronounGroups = async () => {
    return parsePronounGroups((await import(`~~/locale/${getLocale()}/pronouns/pronounGroups.tsv`)).default);
};

export const loadPronounExamples = async () => {
    const examplesRaw = (await import(`~~/locale/${getLocale()}/pronouns/examples.tsv`)).default as PronounExamplesData[];
    return buildList(function* () {
        for (const e of examplesRaw) {
            yield new PronounExample(
                Example.parse(e.singular),
                Example.parse(e.plural || e.singular),
                Example.parse(e.null || e.singular),
                Example.parse(e.null_plural || e.plural || e.singular),
                e.isHonorific,
                e.categories
                    ? e.categories.split(',').map((c) => c.trim())
                            .filter((c) => c)
                    : [],
            );
        }
    });
};

export const loadPronounLibrary = async (config: Config) => {
    const [pronouns, pronounGroups] = await Promise.all([loadPronouns(config), loadPronounGroups()]);
    return new PronounLibrary(config, pronounGroups, pronouns);
};

export const loadNounsData = async (): Promise<NounsData> => {
    try {
        return (await import(`~~/locale/${getLocale()}/nouns/nounsData.suml`)).default;
    } catch (error) {
        return {};
    }
};

export const loadNounTemplates = async () => {
    try {
        const nounTemplatesRaw = (await import(`~~/locale/${getLocale()}/nouns/nounTemplates.tsv`)).default;
        return buildList(function* () {
            for (const t of nounTemplatesRaw) {
                yield NounTemplate.from(t);
            }
        });
    } catch (error) {
        return [];
    }
};

export const loadNounAbbreviations = async (): Promise<Record<string, string>> => {
    try {
        const abbreviationsRaw = (await import(`~~/locale/${getLocale()}/nouns/abbr.tsv`)).default;
        return Object.fromEntries(abbreviationsRaw.map((abbreviationRaw: { abbreviation: string; meaning: string }) => {
            return [abbreviationRaw.abbreviation, abbreviationRaw.meaning];
        }));
    } catch (error) {
        return {};
    }
};

export const loadPeople = async () => {
    const peopleRaw = (await import(`~~/locale/${getLocale()}/people/people.tsv`)).default;
    return buildList(function* () {
        for (const p of peopleRaw) {
            yield new Person(
                p.name,
                p.description,
                p.pronouns.split(','),
                p.sources ? p.sources.split(',') : [],
            );
        }
    });
};

export const loadNameCount = async () => {
    try {
        return (await import(`~~/locale/${getLocale()}/names/nameCount.ts`)).default;
    } catch (error) {
        return {};
    }
};

export const loadCalendar = async () => {
    const locale = getLocale();
    const baseUrl = getUrlForLocale(locale);

    try {
        const localEvents = (await import(`~~/locale/${locale}/calendar/events.ts`)).default;
        return buildCalendar(localEvents, baseUrl);
    } catch (error) {
        // quickfix: not sure why that would happen (events.ts always exists, with at least `export default []`),
        // but apparently on Safari on Polish version (only?) we can get "500 Error Cannot access uninitialized variable."
        // returning [] still loads events correctly (via a separate request?)
        return buildCalendar([], baseUrl);
    }
};
