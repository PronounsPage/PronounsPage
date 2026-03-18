import type { Event } from '#shared/calendar/helpers.ts';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const calendarEventsGenerator = async () => {
    const obj = {} as Partial<Record<LocaleCode, () => Promise<Event[]>>>;
    for (const locale of locales) {
        obj[locale.code] = async () => (await import(`~~/locale/${locale.code}/calendar/events.ts`)).default;
    }
    return obj;
};

export const calendarEventsByLocale = await calendarEventsGenerator();
