import * as Sentry from '@sentry/nuxt';

Sentry.init({
    dsn: process.env.NUXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NUXT_PUBLIC_ENV,
    tracesSampleRate: 0.1,
    attachStacktrace: true,
});
