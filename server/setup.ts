import * as Sentry from '@sentry/node';

import '../src/dotenv.ts';

Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 1.0,
});
