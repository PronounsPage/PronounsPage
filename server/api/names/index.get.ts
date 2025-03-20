import { getLocale } from '~/server/data.ts';
import { getNameEntries } from '~/server/names.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getNameEntries(db, isGranted, getLocale(event));
});
