import { validate } from 'uuid';

import { loadCalendar, loadTranslator } from '#server/data.ts';
import type { Calendar, Event } from '#shared/calendar/helpers.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

/**
 * Handles requests made to the `:locale-:year-:uuid` syntax
 */
const threeSegmentRequest = (
    uuid: string,
    parts: string[],
    translator: Translator,
    calendar: Calendar,
) => {
    const year = calendar.getYear(parseInt(parts[1]));
    if (!year) {
        throw notFound();
    }

    return renderEvents({ [year.year]: [year.eventsByUuid[uuid]] }, translator);
};

/**
 * Handles requests made to the `:locale-:year` syntax
*/
const twoSegmentRequest = (
    parts: string[],
    translator: Translator,
    calendar: Calendar,
) => {
    const year = calendar.getYear(parseInt(parts[1]));
    if (!year) {
        throw notFound();
    }

    return renderEvents({ [year.year]: year.events }, translator);
};

/**
 * Handles requests made to the `:locale` syntax
*/
const oneSegmentRequest = (
    translator: Translator,
    calendar: Calendar,
    onlyFirstDays: boolean,
) => {
    const events: Record<number, Event[]> = {};
    for (const year of calendar.getAllYears()) {
        events[year.year] = year.events;
    }

    return renderEvents(events, translator, onlyFirstDays);
};

export default defineEventHandler(async (event) => {
    // This is going to be used to try and collect stuff for the queer calendar
    // Anything that doesn't start with a `queer-calendar-` prefix is going to be ignored,
    // so we don't have to worry about it being hit by bots or something. Return 404 for them

    const slug = getRouterParam(event, 'slug')!;
    if (!slug.startsWith('queer-calendar-')) {
        throw notFound();
    }

    // fix uri-encoded `@` symbol, remove prefix, and file extension
    const reducedSlug = decodeURIComponent(slug.replace(/(queer-calendar-)|(\.ics)/gmi, ''));
    const parts = reducedSlug.split('-');

    const locale = parts[0] as LocaleCode;

    const [translator, calendar] = await Promise.all([loadTranslator(locale), loadCalendar(locale)]);

    let calendarContent: string | undefined = undefined;

    const onlyFirstDays = getQuery(event).only_first_days !== undefined;

    switch (parts.length) {
        // Option 1: :locale-@:username (Username Version)
        // Option 2: :locale-:year (Year Version)
        case 2: {
            calendarContent = /@/g.test(reducedSlug)
                ? await event.$fetch(`/api/public/v3/user/calendar/${parts[1].replace('@', '')}?locale=${locale}`)
                // Year version
                : twoSegmentRequest(parts, translator, calendar);
            break;
        }

        // :locale
        case 1: {
            calendarContent = oneSegmentRequest(translator, calendar, onlyFirstDays);
            break;
        }

        default: {
            // Due to how UUIDs are formatted, they get split up meaning we have to catch it in here
            // :locale-:year-:uuid
            if (parts.length > 3) {
                const uuid = parts.slice(2).join('-');
                if (validate(uuid)) {
                    calendarContent = threeSegmentRequest(uuid, parts, translator, calendar);
                    break;
                }
            }

            throw createError({
                status: 400,
                statusText: 'Malformed request',
            });
        }
    }

    setHeader(event, 'content-type', 'text/calendar');

    return calendarContent;
});
