import { getLocale } from '~/server/data.ts';
import { getSourcesEntries } from '~/server/sources.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const pronounsFilter = getQuery(event).pronoun as string | undefined;

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getSourcesEntries(db, isGranted, locale, pronounsFilter);
});
