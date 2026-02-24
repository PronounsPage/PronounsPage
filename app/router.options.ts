import type { RouterOptions } from '@nuxt/schema';

import { loadConfig } from '~~/app/src/data.ts';

const routerOptions: RouterOptions = {
    routes: async (routes) => {
        if (process.env.TEST) {
            // workaround as there is no way to retrieve the original page routes
            // which get overridden in the nuxt test environment by this router options
            global.originalRoutes = routes;
        }
        // must use loadConfig() instead of useConfig() because routes are resolved
        // before user plugins with enforce: pre are run
        const config = await loadConfig();
        return (routes || []).flatMap((route) => {
            if (route.meta?.translatedPaths) {
                const translatedPaths = route.meta.translatedPaths(config);

                if (translatedPaths.length === 0) {
                    return [];
                }

                if (Array.isArray(translatedPaths)) {
                    return [{
                        ...route,
                        path: decodeURI(translatedPaths[0]),
                        alias: translatedPaths.slice(1).map((r) => decodeURI(r)),
                    }];
                }

                return Object.entries(translatedPaths).map(([name, translatedRoute]) => {
                    return {
                        ...route,
                        name,
                        path: decodeURI(translatedRoute.paths[0]),
                        alias: translatedRoute.paths.slice(1).map((r) => decodeURI(r)),
                        meta: translatedRoute.meta,
                    };
                });
            }
            return [route];
        });
    },
};
export default routerOptions;
