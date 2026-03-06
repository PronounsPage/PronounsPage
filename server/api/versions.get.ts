import { getLocale } from '#server/data.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';

export default defineEventHandler((event) => {
    return Object.fromEntries(buildLocaleList(getLocale(event)).map((locale) => [locale.code, locale]));
});
