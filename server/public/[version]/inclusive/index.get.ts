import { getLocale, loadConfig } from '#server/data.ts';
import { getInclusiveEntries } from '#server/inclusive.ts';

export default defineEventHandler(async (event) => {
    // Note: no need to version this :)
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const db = useDatabase(event);
    return await getInclusiveEntries(
        db,
        (..._: Parameters<IsGrantedFn>) => false, // Always return false as this is a PUBLIC route
        locale,
    );
});
