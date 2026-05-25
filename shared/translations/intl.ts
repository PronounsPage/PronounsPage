import type { Translator } from '#shared/translations/translator.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

/**
 * weekday is 1 for Monday up to 7 for Sunday
 */
type WeekdayFormatter = (weekday: number) => string;

export const buildWeekdayFormatter = (locale: LocaleCode, translator: Translator): WeekdayFormatter => {
    if (translator.has('calendar.weekdays')) {
        return (weekday) => translator.translate(`calendar.weekdays.${weekday}`);
    }
    const format = Intl.DateTimeFormat(locale, { weekday: 'long' });
    return format.format;
};
