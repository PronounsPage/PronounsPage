import { Calendar } from '#shared/calendar/helpers.ts';
import type { Event } from '#shared/calendar/helpers.ts';
import internationalEvents from '~~/locale/_/calendar/events.ts';

export const buildCalendar = (localEvents: Event[], baseUrl: string) => {
    return new Calendar(
        [...internationalEvents, ...localEvents],
        baseUrl,
        2021,
        2025,
    );
};
