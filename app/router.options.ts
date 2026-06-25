import type { RouterOptions } from '@nuxt/schema';
import { nextTick } from 'vue';
import type { RouteRecordRaw } from 'vue-router';

import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';

const LG_BREAKPOINT = 992;

let fromNavOrSubmenu = false;
if (import.meta.client) {
    document.addEventListener('mousedown', (e: MouseEvent) => {
        fromNavOrSubmenu = !!(e.target as Element).closest('header, [data-submenu]');
    }, true);
}

export const translatePathsInRoutes = (routes: ReadonlyArray<RouteRecordRaw>, config: Config) => {
    return routes.flatMap((route) => {
        if (route.meta?.translatedPaths) {
            const translatedPaths = route.meta.translatedPaths(config);

            if (translatedPaths.length === 0) {
                return [];
            }

            if (Array.isArray(translatedPaths)) {
                return [{ ...route, path: translatedPaths[0], alias: translatedPaths.slice(1) }];
            }

            return Object.entries(translatedPaths).map(([name, translatedRoute]) => {
                return {
                    ...route,
                    name,
                    path: translatedRoute.paths[0],
                    alias: translatedRoute.paths.slice(1),
                    meta: translatedRoute.meta,
                };
            });
        }
        return [route];
    });
};

const routerOptions: RouterOptions = {
    scrollBehavior(to, from, savedPosition) {
        // scroll to just below the (sub)menu, unless hash specified or menu used
        if (savedPosition) {
            return savedPosition;
        }
        if (to.hash) {
            return { el: to.hash };
        }
        if (from.path === to.path) {
            return undefined;
        }
        if (import.meta.client && window.innerWidth < LG_BREAKPOINT && !fromNavOrSubmenu && from.matched.length > 0) {
            fromNavOrSubmenu = false;
            return nextTick().then(() => {
                const header = document.querySelector<HTMLElement>('header');
                const submenu = document.querySelector<HTMLElement>('[data-submenu]');
                return { top: (header?.offsetHeight ?? 0) + (submenu?.offsetHeight ?? 0) };
            });
        }
        fromNavOrSubmenu = false;
        return { top: 0 };
    },
    routes: async (routes) => {
        if (process.env.TEST) {
            // workaround as there is no way to retrieve the original page routes
            // which get overridden in the nuxt test environment by this router options
            global.originalRoutes = routes;
        }
        // must use loadConfig() instead of useConfig() because routes are resolved
        // before user plugins with enforce: pre are run
        const config = await loadConfig();
        return translatePathsInRoutes(routes, config);
    },
};
export default routerOptions;
