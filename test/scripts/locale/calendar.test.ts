import { describe, expect, test } from 'vitest';

import locales from '~~/locale/locales.ts';

const codes = locales.map((locale) => locale.code);

describe.each(codes)('calendar events for $0', async (code) => {
    const events = (await import(`~~/locale/${code}/calendar/events.ts`)).default ?? [];

    test('contain valid MessageFormat 2 syntax', () => {
        for (const event of events) {
            expect(event.name).toBeValidMessageFormat2Syntax('');
        }
    });
});
