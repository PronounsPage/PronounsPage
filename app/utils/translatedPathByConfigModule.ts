import type { Toggable } from '~~/locale/config.ts';

export default (
    configModule: Toggable<{ route: string }> | undefined,
    subpage: string | null = null,
): string[] => {
    if (!configModule?.enabled) {
        return [];
    }
    let path = `/${encodeURIComponentOnClient(configModule.route)}`;
    if (subpage) {
        path += `/${subpage}`;
    }
    return [path];
};
