// Original route: /api/queer-calendar-:locale-:year.ics
// New route: /api/public/:version/calendar/queer/:year?only_first_days

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);
    const initYear = getRouterParam(event, 'year')!;

    const year = calendar.getYear(parseInt(initYear, 10));

    setHeader(event, 'content-type', 'text/calendar');
    setHeader(event, 'Content-Disposition', `attachment; filename="queer-calendar-${locale}-${initYear}.ics"`);

    if (!year) {
        throw notFound();
    }

    return renderEvents({ [year.year]: year.events }, translator);
});
