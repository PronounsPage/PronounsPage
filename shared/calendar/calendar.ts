import internationalEvents from '~~/locale/_/calendar/events.ts';
import { Calendar } from '~~/shared/calendar/helpers.ts';
import type { Event } from '~~/shared/calendar/helpers.ts';

export const buildCalendar = (localEvents: Event[], baseUrl: string) => {
    return new Calendar(
        [...internationalEvents, ...localEvents], // TODO , ...namedays
        baseUrl,
        2021,
        2025,
    );
};
