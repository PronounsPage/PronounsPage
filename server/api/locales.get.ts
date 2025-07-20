import { getLocale } from '~~/server/data.ts';
import buildLocaleList from '~~/shared/buildLocaleList.ts';

export default defineEventHandler((event) => {
    return buildLocaleList(getLocale(event));
});
