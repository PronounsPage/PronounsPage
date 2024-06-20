import { Calendar, Event, EventLevel, day } from './helpers.ts';
import internationalEvents from '../../locale/_/calendar/events.ts';
import localEvents from '../../data/calendar/events.ts';

import rawNamedays from '../../data/names/namedays.json' with { type: 'json' };

const namedays = [];
for (const name in rawNamedays) {
    if (!rawNamedays.hasOwnProperty(name)) {
        continue;
    }
    for (const nd of rawNamedays[name]) {
        const [m, d] = nd.split('-');
        namedays.push(new Event(`nameday$${name}`, null, parseInt(m), day(parseInt(d)), EventLevel.Nameday));
    }
}

export const buildCalendar = (baseUrl: string) => {
    return new Calendar(
        [...internationalEvents, ...localEvents], // TODO , ...namedays
        baseUrl,
        2021,
        2024,
    );
};
