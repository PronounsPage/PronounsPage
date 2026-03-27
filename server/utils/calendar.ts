import * as Sentry from '@sentry/node';
import type { H3Event } from 'h3';
import { createEvents } from 'ics';

import type { Event, Day } from '#shared/calendar/helpers.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';
import type { LocaleDescription } from '~~/locale/locales.ts';
import { loadCalendar, loadTranslator } from '~~/server/data.ts';

// TODO caching? // import { caches } from "../../src/cache";

export const renderEvents = (
    event: H3Event,
    yearEvents: Record<number, Event[]>,
    translator: Translator,
    onlyFirstDays: boolean = false,
    calNameExtra: string = '',
) => {
    const events = [];
    let i = 1;
    for (const year in yearEvents) {
        if (!Object.hasOwn(yearEvents, year)) {
            continue;
        }
        for (const loopEvent of yearEvents[year]) {
            if (!loopEvent) {
                continue;
            }
            const ics = loopEvent.toIcs(parseInt(year), translator, i, onlyFirstDays, calNameExtra);
            if (ics !== null) {
                events.push(ics);
            }
        }
        i++;
    }

    if (events.length === 0) {
        throw createError({
            status: 404,
            statusText: 'Not found',
        });
    }

    const { error, value } = createEvents(events);

    if (error) {
        Sentry.captureException(error);
        throw createError({
            status: 500,
            statusText: 'Unexpected server error',
        });
    }

    return value;
};

export const buildMessage = (
    events: string[],
    locale: LocaleDescription,
    translator: Translator,
    day: Day,
    link: string,
): string | null => {
    if (events.length === 0) {
        return null;
    }

    let message = `[${locale.name}] ${day.toString()}\n\n${translator.translate('calendar.banner')}:\n`;
    for (const event of events) {
        message += ` - ${event}\n`;
    }
    message += `\n${link}`;

    return message;
};

export const eventsSummary = async (config: Config, day: Day, locale: LocaleDescription) => {
    const [translator, calendar] = await Promise.all([loadTranslator(config.locale), loadCalendar(config.locale)]);
    const eventsRaw = calendar.getCurrentYear()!.eventsByDate[day.toString()];

    const link = `${locale.url}/${encodeURIComponent(config.calendar!.route!)}/${day}`;
    const image = `${locale.url}/calendar/${locale.code}/${day}.png`;

    let message = null;
    const events = [];
    if (eventsRaw !== undefined && eventsRaw.length > 0) {
        for (const event of eventsRaw) {
            events.push(translator.translate(`calendar.events.${(event.name)}`, {}, event.name));
            delete event.daysMemoise;
        }
    }
    let eventsForMessage = [...events];
    while (true) {
        message = buildMessage(eventsForMessage, locale, translator, day, link);

        if (message === null || message.length <= 280) {
            break;
        } else {
            eventsForMessage = eventsForMessage.slice(0, eventsForMessage.length - 1);
        }
    }

    return {
        day: day.toString(),
        link,
        image,
        message,
        events,
        eventsRaw: eventsRaw || [],
    };
};
