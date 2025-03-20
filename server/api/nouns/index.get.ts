import { getLocale } from '~/server/data.ts';
import { getNounEntries } from '~/server/nouns.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getNounEntries(db, isGranted, getLocale(event));
});
