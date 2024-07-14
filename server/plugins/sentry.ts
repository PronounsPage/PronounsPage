import * as Sentry from '@sentry/node';
import { H3Error } from 'h3';
import { defineNitroPlugin, useRuntimeConfig } from 'nitropack/runtime';

export default defineNitroPlugin((nitroApp) => {
    const { public: { env, sentry } } = useRuntimeConfig();

    if (!sentry.dsn) {
        return;
    }

    Sentry.init({
        dsn: sentry.dsn,
        environment: env,
        tracesSampleRate: 0.1,
        attachStacktrace: true,
    });

    nitroApp.hooks.hook('error', (error) => {
        if (error instanceof H3Error) {
            if (error.statusCode === 404 || error.statusCode === 422) {
                return;
            }
        }

        Sentry.captureException(error);
    });

    nitroApp.hooks.hookOnce('close', async () => {
        await Sentry.close(2000);
    });
});
