import { Day } from '#shared/calendar/helpers.ts';
import { findLocaleDescription } from '~~/locale/locales.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const dateBase = getRouterParam(event, 'date', { decode: true })!;

    const dateSplit = dateBase.split('-');

    if (dateSplit.length !== 3) {
        throw createError({
            statusCode: 400,
            statusText: 'Invalid Date',
        });
    }

    const [year, month, day] = dateSplit.map((value) => parseInt(value));

    const locale = getLocale(event);
    const config = await loadConfig(locale);
    return await eventsSummary(
        config,
        new Day(year, month, day),
        findLocaleDescription(locale),
    );
});
