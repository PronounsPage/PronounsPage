import { getLocale } from '~/server/data.ts';
import buildLocaleList from '~/src/buildLocaleList.ts';

export default defineEventHandler((event) => {
    return buildLocaleList(getLocale(event));
});
