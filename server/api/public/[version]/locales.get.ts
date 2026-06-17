import { getLocale } from '#server/data.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';

export default defineEventHandler((event) => {
    const list = buildLocaleList(getLocale(event));
    return event.context.apiVersion === 'v2' ? Object.fromEntries(list.map((locale) => [locale.code, locale])) : list;
});