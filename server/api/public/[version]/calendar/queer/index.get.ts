// Original route: /api/queer-calendar-:locale.ics
// New route: /api/public/:version/calendar/queer?only_first_days

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';
import type { Event } from '#shared/calendar/helpers.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const query = getQuery(event);

    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);

    const onlyFirstDays = query.only_first_days !== undefined;

    const events: Record<number, Event[]> = {};
    for (const year of calendar.getAllYears()) {
        events[year.year] = year.events;
    }

    setHeader(event, 'content-type', 'text/calendar');
    setHeader(event, 'Content-Disposition', `attachment; filename="queer-calendar-${locale}.ics"`);

    return renderEvents(events, translator, onlyFirstDays);
});
