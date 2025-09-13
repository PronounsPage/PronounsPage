import buildLocaleList from '#shared/buildLocaleList.ts';
import { getLocale } from '~~/server/data.ts';

export default defineEventHandler((event) => {
    return Object.fromEntries(buildLocaleList(getLocale(event)).map((locale) => [locale.code, locale]));
});
