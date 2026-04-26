import type { Config } from '~~/locale/config.ts';

export default (config: Config, locale: string, route: string): string[] => {
    if (config.locale !== locale) {
        return [];
    }
    return [`/${encodeURIComponentOnClient(route)}`];
};
