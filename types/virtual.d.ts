declare module '#virtual/calendar/events.ts' {
    import type { Event } from '~~/shared/calendar/helpers.ts';

    declare const localEventsByLocale: Record<string, () => Promise<Event[]>>;
    export default localEventsByLocale;
}
