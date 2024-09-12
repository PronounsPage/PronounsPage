import * as Sentry from '@sentry/vue';
import { defineNuxtPlugin, useRouter } from 'nuxt/app';

const USER_AT = /^\/@.+/;
const USER_SUBPAGE = /^\/(u|card)\/.*/;

export const normalizeUrl = (page: URL): URL => {
    if (USER_AT.test(page.pathname)) {
        page.pathname = page.pathname.replace(USER_AT, '/@--redacted--');
    }
    if (USER_SUBPAGE.test(page.pathname)) {
        page.pathname = page.pathname.replace(USER_SUBPAGE, '/$1/--redacted--');
    }
    page.hash = '';
    return page;
};

export default defineNuxtPlugin(() => {
    const router = useRouter();
    router.afterEach((to) => {
        try {
            const url = normalizeUrl(new URL(to.fullPath, window.location.href));
            console.debug('[analytics] tracking page view:', url.toString());
            useTrackPageview({
                data: {
                    url: url.toString(),
                },
            });
        } catch (error) {
            Sentry.captureException(error);
        }
    });
});
