import { getLocale, loadConfig } from '#server/data.ts';
import { getTermsEntries } from '#server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const db = useDatabase(event);
    return await getTermsEntries(
        db,
        (..._: Parameters<IsGrantedFn>) => false, // Always return false as this is a PUBLIC route
        locale
    );
});
