import locales from './locales.ts';

import type { Event } from '#shared/calendar/helpers.ts';

const getCalendarImports = () => {
    const imports: Record<string, () => Promise<Event[]>> = {};
    for (const locale of locales) {
        imports[locale.code] = async () => (await import(`./${locale.code}/calendar/events.ts`)).default;
    }

    return imports;
};

export default getCalendarImports();

export const calendarEventsByLocale = getCalendarImports();
