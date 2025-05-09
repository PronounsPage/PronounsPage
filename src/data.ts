import { parsePronouns, parsePronounGroups } from './buildPronoun.ts';
import { PronounExample, NounTemplate, PronounLibrary, Person, NounDeclension } from './classes.ts';
import { buildList } from './helpers.ts';

import type { Config } from '~/locale/config.ts';
import type { PronounExamplesData } from '~/locale/data.ts';
import type { Translations } from '~/locale/translations.ts';
import { buildCalendar } from '~/src/calendar/calendar.ts';
import { getLocaleForUrl, getUrlForLocale } from '~/src/domain.ts';
import { Example } from '~/src/language/examples.ts';
import type { VariantsFromBaseConverter } from '~/src/language/grammarTables.ts';
import type { NounConventions } from '~/src/nouns.ts';

export const getLocale = () => {
    return getLocaleForUrl(useRequestURL()) ?? '_';
};

export const loadConfig = async (locale?: string): Promise<Config> => {
    return (await import(`~/locale/${locale ?? getLocale()}/config.suml`)).default;
};

export const loadTranslations = async (locale?: string): Promise<Translations> => {
    return (await import(`~/locale/${locale ?? getLocale()}/translations.suml`)).default;
};

export const loadGrammarTableVariantsConverter = async (locale?: string) => {
    try {
        return (await import(`~/locale/${locale ?? getLocale()}/language/grammarTableVariantsConverter.ts`)).default as
            VariantsFromBaseConverter;
    } catch (error) {
        return {};
    }
};

export const loadPronouns = async (config: Config) => {
    return parsePronouns(config, (await import(`~/locale/${getLocale()}/pronouns/pronouns.tsv`)).default);
};

export const loadPronounGroups = async () => {
    return parsePronounGroups((await import(`~/locale/${getLocale()}/pronouns/pronounGroups.tsv`)).default);
};

export const loadPronounExamples = async () => {
    const examplesRaw = (await import(`~/locale/${getLocale()}/pronouns/examples.tsv`)).default as PronounExamplesData[];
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

export const loadNounConventions = async (): Promise<NounConventions | undefined> => {
    try {
        return (await import(`~/locale/${getLocale()}/nouns/nounConventions.suml`)).default;
    } catch (error) {
        return undefined;
    }
};

export const loadNounTemplates = async () => {
    try {
        const nounTemplatesRaw = (await import(`~/locale/${getLocale()}/nouns/nounTemplates.tsv`)).default;
        return buildList(function* () {
            for (const t of nounTemplatesRaw) {
                yield NounTemplate.from(t);
            }
        });
    } catch (error) {
        return [];
    }
};

export const loadNounDeclensionTemplates = async () => {
    try {
        const nounDeclensionTemplatesRaw = (await import(`~/locale/${getLocale()}/nouns/nounDeclension.tsv`)).default;
        return buildList(function* () {
            for (const d of nounDeclensionTemplatesRaw) {
                yield new NounDeclension(d);
            }
        });
    } catch (error) {
        return [];
    }
};

export const loadNounAbbreviations = async (): Promise<Record<string, string>> => {
    try {
        const abbreviationsRaw = (await import(`~/locale/${getLocale()}/nouns/abbr.tsv`)).default;
        return Object.fromEntries(abbreviationsRaw.map((abbreviationRaw: { abbreviation: string; meaning: string }) => {
            return [abbreviationRaw.abbreviation, abbreviationRaw.meaning];
        }));
    } catch (error) {
        return {};
    }
};

export const loadNounCases = async () => {
    try {
        return (await import(`~/locale/${getLocale()}/nouns/cases.ts`)).default;
    } catch (error) {
        return {};
    }
};

export const loadPeople = async () => {
    const peopleRaw = (await import(`~/locale/${getLocale()}/people/people.tsv`)).default;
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
        return (await import(`~/locale/${getLocale()}/names/nameCount.ts`)).default;
    } catch (error) {
        return {};
    }
};

export const loadCalendar = async () => {
    const locale = getLocale();
    const baseUrl = getUrlForLocale(locale);
    const localEvents = (await import(`~/locale/${locale}/calendar/events.ts`)).default;
    /* const rawNamedays = (await import(`~/locale/${config.locale}/names/namedays.json`)).default;
    const namedays = Object.entries(rawNamedays as Record<string, string[]>)
        .flatMap(([name, namedays]) => {
            return namedays.map((nameday) => {
                const [m, d] = nameday.split('-');
                return new Event(`nameday$${name}`, null, parseInt(m), day(parseInt(d)), EventLevel.Nameday);
            });
        }); */
    return buildCalendar(localEvents, baseUrl);
};
