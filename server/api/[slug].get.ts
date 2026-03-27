import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import { loadCalendar, loadTranslator } from '#server/data.ts';
import { Calendar } from '#shared/calendar/helpers.ts';
import type { Event } from '#shared/calendar/helpers.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

/**
 * Handles requests made to the `:locale-:year-:uuid` syntax
 */
const threeSegmentRequest = (
    event: H3Event,
    parts: string[],
    translator: Translator,
    calendar: Calendar,
) => {
    const uuid = parts.slice(2).join('-');
    const year = calendar.getYear(parseInt(parts[1]));
    if (!year) {
        throw createError({
            status: 404,
            statusText: 'Not found',
        });
    }

    return renderEvents(event, { [year.year]: [year.eventsByUuid[uuid]] }, translator);
};

/**
 * Handles requests made to the `:locale-@:username` syntax
*/
const usernameRequest = async (
    event: H3Event,
    parts: string[],
    locale: LocaleCode,
    translator: Translator,
    calendar: Calendar,
    onlyFirstDays: boolean,
) => {
    const db = useDatabase(event);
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
        throw createError({
            status: 404,
            statusText: 'Not found',
        });
    }

    const events = Calendar.generatePersonalCalendarEvents([
        ...JSON.parse(profiles[0].events),
        ...JSON.parse(profiles[0].customEvents),
    ], calendar.getCurrentYear()!);

    const groupedEvents: Record<number, Event[]> = {};
    for (const year of calendar.getAllYears()) {
        groupedEvents[year.year] = events;
    }

    return renderEvents(
        event,
        groupedEvents,
        translator,
        onlyFirstDays,
        ` (@${username})`,
    );
};

/**
 * Handles requests made to the `:locale-:year` syntax
*/
const twoSegmentRequest = (
    event: H3Event,
    parts: string[],
    translator: Translator,
    calendar: Calendar,
) => {
    const year = calendar.getYear(parseInt(parts[1]));
    if (!year) {
        throw createError({
            status: 404,
            statusText: 'Not found',
        });
    }

    return renderEvents(event, { [year.year]: year.events }, translator);
};

/**
 * Handles requests made to the `:locale` syntax
*/
const oneSegmentRequest = (
    event: H3Event,
    translator: Translator,
    calendar: Calendar,
    onlyFirstDays: boolean,
) => {
    const events: Record<number, Event[]> = {};
    for (const year of calendar.getAllYears()) {
        events[year.year] = year.events;
    }

    return renderEvents(event, events, translator, onlyFirstDays);
};

export default defineEventHandler(async (event) => {
    // This is going to be used to try and collect stuff for the queer calendar
    // Anything that doesn't start with a `queer-calendar-` prefix is going to be ignored,
    // so we don't have to worry about it being hit by bots or something. Return 404 for them

    const slug = getRouterParam(event, 'slug')!;
    if (!slug.startsWith('queer-calendar-')) {
        throw createError({
            status: 404,
            statusText: 'Not found',
        });
    }

    // fix uri-encoded `@` symbol, remove prefix, and file extension
    const reducedSlug = decodeURIComponent(slug.replace(/(queer-calendar-)|(\.ics)/gmi, ''));
    const parts = reducedSlug.split('-');

    const locale = parts[0] as LocaleCode;

    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);

    let calendarContent: string | undefined = undefined;

    const onlyFirstDays = getQuery(event).only_first_days !== undefined;

    switch (parts.length) {
        // :locale-:year-:uuid
        case 3: {
            calendarContent = threeSegmentRequest(event, parts, translator, calendar);
            break;
        }

        // Option 1: :locale-@:username (Username Version)
        // Option 2: :locale-:year (Year Version)
        case 2: {
            calendarContent = /@/g.test(reducedSlug)
                // Username version
                ? await usernameRequest(
                        event,
                        parts,
                        locale,
                        translator,
                        calendar,
                        onlyFirstDays,
                    )
                // Year version
                : twoSegmentRequest(event, parts, translator, calendar);
            break;
        }

        // :locale
        case 1: {
            calendarContent = oneSegmentRequest(event, translator, calendar, onlyFirstDays);
            break;
        }

        default: {
            throw createError({
                status: 400,
                statusText: 'Malformed request',
            });
        }
    }

    setHeader(event, 'content-type', 'text/calendar');

    return calendarContent;
});
