import type { Config } from '~~/locale/config.ts';
import locales from '~~/locale/locales.ts';
import { loadSuml } from '~~/server/loader.ts';

export const localesWithConfig = await Promise.all(locales.map(async ({ code }) => {
    return { code, config: await loadSuml<Config>(`locale/${code}/config.suml`) };
}));
