import type { NuxtPage } from 'nuxt/schema';

import type { Config } from '~/locale/config';

export default function extendPages(config: Config): (routes: NuxtPage[]) => void {
    return (routes: NuxtPage[]) => {
        if (config.macrolanguage?.enabled) {
            // Remove all page routes if we are not testing (otherwise the
            // "contain valid internal links" test will fail)
            if (process.env.NODE_ENV !== 'test') {
                routes.splice(0, routes.length);
            }

            // Add the langswitch page
            routes.push({
                path: '/langswitch',
                name: 'langswitch',
                file: '~/pages/langswitch.vue',
            });

            return;
        }

        // Remove the langswitch page if we are not testing
        if (process.env.NODE_ENV !== 'test') {
            routes.splice(routes.findIndex((route) => route.name === 'langswitch'), 1);
        }

        if (config.nouns.enabled) {
            for (const subroute of config.nouns.subroutes || []) {
                routes.push({
                    path: `/${encodeURIComponent(subroute)}`,
                    name: `nouns-${subroute}`,
                    file: `~/data/nouns/${subroute}.vue`,
                });
            }
        }
    };
}
