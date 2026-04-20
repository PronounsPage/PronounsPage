// Old equivalent: /api/queer-calendar-:locale-@:user
// New Route: /api/public/:version/user/calendar/:user?only_first_days

import SQL from 'sql-template-strings';

import { getLocale, loadCalendar, loadTranslator } from '#server/data.ts';
import { Calendar } from '#shared/calendar/helpers.ts';
import type { Event } from '#shared/calendar/helpers.ts';

export default defineEventHandler(async (event) => {
    const slug = getRouterParam(event, 'user')!;
    const query = getQuery(event);
    const db = useDatabase(event);
    const locale = getLocale(event);

    const reducedSlug = decodeURIComponent(slug.replace(/\.ics/gmi, ''));
    const parts = reducedSlug.split('-');

    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);

    const onlyFirstDays = query.only_first_days !== undefined;
    const username = parts[1].substring(1); // remove @
    const profiles = await db.all<{
        events: string;
        customEvents: string;
    }>(SQL`
            SELECT events, customEvents FROM profiles p
            LEFT JOIN users u ON p.userId = u.id
            WHERE u.usernameNorm = ${Normalise.username(username)}
            AND p.locale = ${locale}
        `);

    if (!profiles.length) {
        throw notFound();
    }

    const events = Calendar.generatePersonalCalendarEvents([
        ...JSON.parse(profiles[0].events),
        ...JSON.parse(profiles[0].customEvents),
    ], calendar.getCurrentYear()!);

    const groupedEvents: Record<number, Event[]> = {};
    for (const year of calendar.getAllYears()) {
        groupedEvents[year.year] = events;
    }

    setHeader(event, 'content-type', 'text/calendar');

    return renderEvents(groupedEvents, translator, onlyFirstDays, ` (@${username})`);
});