import * as Sentry from '@sentry/node';

Sentry.init({
    dsn: process.env.NUXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
    // TODO: Http integration breaks Puppeteer
    integrations: (integrations) => integrations.filter(integration => integration.name !== 'Http'),
    beforeSend(event, hint) {
        console.error(hint.originalException || hint.syntheticException);
        return event;
    },
});
