import { getLocale, loadConfig } from '~~/server/data.ts';
import { getTermsEntries } from '~~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    return await getTermsEntries(db, isGranted, locale);
});
