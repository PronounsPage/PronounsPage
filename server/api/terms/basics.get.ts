import { getLocale, loadConfig } from '~~/server/data.ts';
import { getTermsEntriesBasics } from '~~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const db = useDatabase(event);
    return await getTermsEntriesBasics(db, locale);
});
