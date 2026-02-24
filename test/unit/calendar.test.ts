import { describe, expect, test } from 'bun:test';

import { calendarEventsByLocale } from '~~/locale/calendar.ts';
import { localeCodes } from '~~/locale/locales.ts';

describe.each(localeCodes)('calendar events for %p', async (code) => {
    const events = await calendarEventsByLocale[code]?.() ?? [];

    test('contain valid MessageFormat 2 syntax', () => {
        for (const event of events) {
            expect(event.name).toBeValidMessageFormat2Syntax('');
        }
    });
});
