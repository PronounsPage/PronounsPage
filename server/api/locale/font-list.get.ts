import { loadSuml } from '#server/loader.ts';
import type { Config } from '~~/locale/config';
import localeDescriptions from '~~/locale/locales.ts';

export default defineEventHandler(async () => {
    return Object.fromEntries(
        await Promise.all(
            localeDescriptions
                .map(async (locale) => {
                    return [
                        locale.code,
                        (await loadSuml<Config>(`locale/${locale.code}/config.suml`)).style.fontHeadings,
                    ] as const;
                }),
        ),
    ) as Record<string, string[]>;
});
