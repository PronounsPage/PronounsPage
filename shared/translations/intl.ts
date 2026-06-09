import type { DateTime } from 'luxon';

import type { Translator } from '#shared/translations/translator.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

type WeekdayFormatter = (datetime: DateTime) => string;

export const buildWeekdayFormatter = (locale: LocaleCode, translator: Translator): WeekdayFormatter => {
    if (translator.has('calendar.weekdays')) {
        return (datetime) => translator.translate(`calendar.weekdays.${datetime.weekday}`);
    }
    const format = Intl.DateTimeFormat(locale, { weekday: 'long' });
    return (datetime) => format.format(datetime.toJSDate());
};

export type Comparator = (a: string, b: string) => number;

export const buildComparator = (locale: LocaleCode, translator: Translator): Comparator => {
    if (translator.has('alphabet')) {
        const alphabet = translator.translate('alphabet');
        return (a, b) => {
            a = a.toLowerCase();
            b = b.toLowerCase();
            const smallestLength = Math.min(a.length, b.length);
            for (let i = 0; i < smallestLength; i++) {
                if (a[i] === b[i]) {
                    continue;
                }
                if (alphabet.includes(a[i]) && alphabet.includes(b[i])) {
                    return alphabet.indexOf(a[i]) - alphabet.indexOf(b[i]);
                }
                return alphabet.includes(a[i]) ? 1 : -1;
            }
            return a.length - b.length;
        };
    }
    const collator = Intl.Collator(locale, { sensitivity: 'accent' });
    return collator.compare;
};
