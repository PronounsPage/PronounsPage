import { getLocale } from '~/server/data.ts';
import { getTermsEntries } from '~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getTermsEntries(db, isGranted, getLocale(event));
});
