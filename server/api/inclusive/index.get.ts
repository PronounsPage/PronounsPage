import { getLocale, loadConfig } from '~~/server/data.ts';
import { getInclusiveEntries } from '~~/server/inclusive.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    return await getInclusiveEntries(db, isGranted, locale);
});
