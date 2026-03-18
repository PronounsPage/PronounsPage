import type { Config } from '~~/locale/config';
import localeDescriptions from '~~/locale/locales.ts';
import { loadSuml } from '~~/server/loader.ts';

const getFontHeadingsByLocale = async () => {
    const configByLocale = Object.fromEntries(await Promise.all(localeDescriptions.map(async (locale) => {
        return [locale.code, await loadSuml<Config>(`locale/${locale.code}/config.suml`)] as const;
    })));

    const fontHeadingsByLocale = Object.fromEntries(Object.entries(configByLocale)
        .map(([localeCode, config]) => [localeCode, config.style.fontHeadings]));

    return fontHeadingsByLocale;
};

export const fontHeadingsByLocale: Record<string, string[]> = await getFontHeadingsByLocale();
