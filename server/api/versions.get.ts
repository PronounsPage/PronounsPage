import buildLocaleList from '#shared/buildLocaleList.ts';
import { getLocale } from '~~/server/data.ts';

export default defineEventHandler((event) => {
    return buildLocaleList(getLocale(event));
});
