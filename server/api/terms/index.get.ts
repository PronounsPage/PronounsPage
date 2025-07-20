import { getLocale, loadConfig } from '~~/server/data.ts';
import { getTermsEntries } from '~~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'terminology');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getTermsEntries(db, isGranted, locale);
});
