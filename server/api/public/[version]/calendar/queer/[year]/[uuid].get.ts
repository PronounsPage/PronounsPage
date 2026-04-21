// Original route: /api/queer-calendar-:locale-:year-:uuid.ics
// New route: /api/public/:version/calendar/queer/:year/:uuid?only_first_days

import { validate } from 'uuid';

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);
    const year = calendar.getYear(parseInt(getRouterParam(event, 'year')!, 10));
    const uuid = getRouterParam(event, 'uuid')!.replace('\.ics', ''); // Allow for .ics suffix to be included, but remove it for processing;

    if (!year) {
        throw notFound();
    }

    setHeader(event, 'content-type', 'text/calendar');

    if (validate(uuid)) {
        return renderEvents({ [year.year]: [year.eventsByUuid[uuid]] }, translator);
    }
});
