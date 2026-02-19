import type { Event } from '#shared/calendar/helpers.ts';
import Locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const getCalendars = async () => {
    const calendars: Partial<Record<LocaleCode, () => Promise<Event[]>>> = {};
    for (const locale in Locales) {
        calendars[locale as LocaleCode] = async () => (
            await import(`~~/locale/${locale}/calendar/events.ts`)
        ).default as Promise<Event[]>;
    }
    return calendars;
};

export const calendarEventsByLocale: Partial<Record<LocaleCode, () => Promise<Event[]>>> = await getCalendars();
