import { Event, day, EventLevel } from '~~/shared/calendar/helpers.ts';

export default [
    new Event('Faroe Pride skrúðgongan', 'LGBTQ', 7, day(27), EventLevel.Day, [
        'lgbtq',
        'pride parade',
        'gay',
        'homosexual',
    ], null, null, (year) => year >= 2012),
    new Event('Hjúnabandsjavnstøðudagurin', '_hrc', 7, day(1), EventLevel.Day),
];
