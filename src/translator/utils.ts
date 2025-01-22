import * as Sentry from '@sentry/browser';

export function warnMissingTranslation(key: string): void {
    Sentry.captureMessage(`Cannot find translation: ${key}`, 'warning');
}
