import type { Config } from '~~/locale/config.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default (config: Config, locale: LocaleCode, route: string): string[] => {
    if (config.locale !== locale) {
        return [];
    }
    return [`/${encodeURIComponent(route)}`];
};
