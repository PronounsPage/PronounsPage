import { Day } from '#shared/calendar/helpers.ts';
import { findLocaleDescription } from '~~/locale/locales.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const config = await loadConfig(locale);
    return await eventsSummary(
        config,
        Day.today(),
        findLocaleDescription(locale),
    );
});
