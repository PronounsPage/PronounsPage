import { getLocale, loadConfig } from '#server/data.ts';
import { getTermsEntries } from '#server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const { isGranted } = await useAuthentication(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const db = useDatabase(event);
    const terms = await getTermsEntries(
        db,
        isGranted,
        locale
    );

    return terms;
});
