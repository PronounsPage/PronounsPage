import * as Sentry from '@sentry/vue';
import type { Plugin } from '@nuxt/types';
import type Plausible from 'plausible-tracker';

interface PlausibleContext {
    plausible: ReturnType<typeof Plausible>;
    to: URL;
    from: URL;
}

const defaultHandler = ({ plausible, to }: PlausibleContext): void => {
    console.debug('[analytics] Tracking default handler: %O', to);
    plausible.trackPageview({
        url: to.toString(),
    });
};

const redact = (
    redactor: (v: URL) => URL,
    base: (ctx: PlausibleContext) => void = defaultHandler,
): (ctx: PlausibleContext) => void => {
    return (ctx) => base({
        ...ctx,
        to: redactor(ctx.to),
    });
};

interface TrackerOverride {
    test(path: string): boolean;
    handling(ctx: PlausibleContext): void;
}

const USER_AT = /^\/@.+/;
const USER_SUBPAGE = /^\/(u|card)\/.*/;

const TRACKER_OVERRIDES: TrackerOverride[] = [
    {
        test(v: string): boolean {
            return USER_AT.test(v) || USER_SUBPAGE.test(v);
        },
        handling: redact((v: URL): URL => {
            let pathname = v.pathname;
            if (USER_AT.test(pathname)) {
                pathname = pathname.replace(USER_AT, '/@--redacted--');
            }
            if (USER_SUBPAGE.test(pathname)) {
                pathname = pathname.replace(USER_SUBPAGE, '/$1/--redacted--');
            }
            v.pathname = pathname;
            return v;
        }),
    },
];

const plugin: Plugin = ({ app }) => {
    const plausible = app.$plausible;

    app.router?.afterEach((to, from) => {
        let handler = defaultHandler;
        for (const trackerOverride of TRACKER_OVERRIDES) {
            if (!trackerOverride.test(to.fullPath)) {
                continue;
            }
            handler = trackerOverride.handling;
            break;
        }

        // console.log("[analytics] Tracking pageview")
        try {
            handler({
                plausible,
                to: new URL(to.fullPath, window.location.href),
                from: new URL(from.fullPath, window.location.href),
            });
        } catch (error) {
            Sentry.captureException(error);
        }
    });
};

export default plugin;
