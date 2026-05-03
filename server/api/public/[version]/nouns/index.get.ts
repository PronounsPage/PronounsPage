import { getLocale, loadConfig } from '#server/data.ts';
import { getNounEntries } from '#server/nouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const nouns = await getNounEntries(db, isGranted, locale);
    return nouns;
});
