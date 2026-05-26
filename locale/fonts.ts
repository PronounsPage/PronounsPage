import { loadSuml } from '~~/server/loader';
import locales from './locales.ts';
import type { Config } from './config';

const getFonts = async (): Promise<Record<string, string[]>> => {
    const configByLocale = Object.fromEntries(
        await Promise.all(locales.map(async (locale) => {
            return [locale.code, await loadSuml<Config>(`locale/${locale.code}/config.suml`)] as const;
        })));

    const fontHeadingsByLocale = Object.fromEntries(Object.entries(configByLocale)
        .map(([localeCode, config]) => [localeCode, config.style.fontHeadings]));

    return fontHeadingsByLocale;
}

export default getFonts;

export const fontHeadingsByLocale = await getFonts();