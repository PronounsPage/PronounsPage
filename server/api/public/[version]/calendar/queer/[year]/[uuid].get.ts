// Original route: /api/queer-calendar-:locale-:year-:uuid.ics
// New route: /api/public/:version/calendar/queer/:year/:uuid?only_first_days

import { validate } from 'uuid';

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);
    const initYear = getRouterParam(event, 'year')!;
    const year = calendar.getYear(parseInt(initYear, 10));
    const uuid = getRouterParam(event, 'uuid')!.replace('\.ics', ''); // Allow for .ics suffix to be included, but remove it for processing;

    if (!year) {
        throw notFound();
    }

    setHeader(event, 'content-type', 'text/calendar');
    setHeader(event, 'Content-Disposition', `attachment; filename="queer-calendar-${locale}-${initYear}-${uuid}.ics"`);

    if (validate(uuid)) {
        return renderEvents({ [year.year]: [year.eventsByUuid[uuid]] }, translator);
    }
});
