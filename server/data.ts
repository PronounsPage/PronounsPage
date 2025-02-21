import type { H3Event } from 'h3';

import localeEventImports from '#virtual/calendar/events.ts';
import type { Config } from '~/locale/config.ts';
import type { PronounExamplesData } from '~/locale/data.ts';
import { loadSumlFromBase } from '~/server/loader.ts';
import { rootDir } from '~/server/paths.ts';
import { parsePronounGroups, parsePronouns } from '~/src/buildPronoun.ts';
import { buildCalendar } from '~/src/calendar/calendar.ts';
import type { Calendar } from '~/src/calendar/helpers.ts';
import { PronounLibrary } from '~/src/classes.ts';
import type { Pronoun, PronounGroup } from '~/src/classes.ts';
import { getLocaleForUrl } from '~/src/domain.ts';
import { Translator } from '~/src/translator.ts';
import { loadTsv } from '~/src/tsv.ts';

const setDefault = async <K, V>(map: Map<K, V>, key: K, supplier: () => Promise<V>): Promise<V> => {
    const value = map.get(key);
    if (value !== undefined) {
        return value;
    }
    const computedValue = await supplier();
    map.set(key, computedValue);
    return computedValue;
};

export const getLocale = (event: H3Event): string => {
    const query = getQuery(event);
    if (typeof query.locale === 'string') {
        return query.locale;
    }
    return getLocaleForUrl(getRequestURL(event)) ?? '_';
};

const configByLocale: Map<string, Config> = new Map();
export const loadConfig = async (locale: string): Promise<Config> => {
    return setDefault(configByLocale, locale, async () => {
        return loadSumlFromBase(`/locale/${locale}/config`) as Config;
    });
};

const baseTranslations = loadSumlFromBase('locale/_base/translations');
const translatorByLocale: Map<string, Translator> = new Map();
export const loadTranslator = async (locale: string): Promise<Translator> => {
    return setDefault(translatorByLocale, locale, async () => {
        const translations = loadSumlFromBase(`locale/${locale}/translations`);
        return new Translator(translations, baseTranslations, await loadConfig(locale));
    });
};

const pronounsByLocale: Map<string, Record<string, Pronoun>> = new Map();
export const loadPronouns = async (locale: string): Promise<Record<string, Pronoun>> => {
    return setDefault(pronounsByLocale, locale, async () => {
        return parsePronouns(await loadConfig(locale), loadTsv(`${rootDir}/locale/${locale}/pronouns/pronouns.tsv`));
    });
};

const pronounGroupsByLocale: Map<string, PronounGroup[]> = new Map();
export const loadPronounGroups = async (locale: string): Promise<PronounGroup[]> => {
    return setDefault(pronounGroupsByLocale, locale, async () => {
        return parsePronounGroups(loadTsv(`${rootDir}/locale/${locale}/pronouns/pronounGroups.tsv`));
    });
};

const pronounLibraryByLocale: Map<string, PronounLibrary> = new Map();
export const loadPronounLibrary = async (locale: string): Promise<PronounLibrary> => {
    return setDefault(pronounLibraryByLocale, locale, async () => {
        const [config, pronounGroups, pronouns] =
            await Promise.all([loadConfig(locale), loadPronounGroups(locale), loadPronouns(locale)]);
        return new PronounLibrary(config, pronounGroups, pronouns);
    });
};

const pronounExamplesByLocale: Map<string, PronounExamplesData[]> = new Map();
export const loadPronounExamples = async (locale: string): Promise<PronounExamplesData[]> => {
    return setDefault(pronounExamplesByLocale, locale, async () => {
        return loadTsv(`${rootDir}/locale/${locale}/pronouns/examples.tsv`) as PronounExamplesData[];
    });
};

const calendarByLocale: Map<string, Calendar> = new Map();
export const loadCalendar = async (locale: string): Promise<Calendar> => {
    return setDefault(calendarByLocale, locale, async () => {
        const runtimeConfig = useRuntimeConfig();
        const localEvents = await localeEventImports[locale]();
        return buildCalendar(localEvents, runtimeConfig.public.baseUrl);
    });
};
