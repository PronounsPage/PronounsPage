import { describe, expect, test } from 'bun:test';

import { calendarEventsByLocale } from '~~/locale/calendar.ts';
import locales from '~~/locale/locales.ts';

const codes = locales.map((locale) => locale.code);

describe.each(codes)('calendar events for $0', async (code) => {
    const events = await calendarEventsByLocale[code]?.() ?? [];

    test('contain valid MessageFormat 2 syntax', () => {
        for (const event of events) {
            expect(event.name).toBeValidMessageFormat2Syntax('');
        }
    });
});
