// Original route: /api/queer-calendar-:locale-:year.ics
// New route: /api/public/:version/calendar/queer/:year?only_first_days

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);

    const year = calendar.getYear(parseInt(getRouterParam(event, 'year')!));

    setHeader(event, 'content-type', 'text/calendar');

    if (!year) {
        throw notFound();
    }

    return renderEvents({ [year.year]: year.events }, translator);
});
