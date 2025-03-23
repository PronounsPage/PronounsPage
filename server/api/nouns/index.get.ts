import { getLocale, loadConfig } from '~/server/data.ts';
import { getNounEntries } from '~/server/nouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase();
    return await getNounEntries(db, isGranted, locale);
});
