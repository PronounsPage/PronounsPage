import { getLocale } from '~/server/data.ts';
import { getInclusiveEntries } from '~/server/inclusive.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getInclusiveEntries(db, isGranted, getLocale(event));
});
