import { getLocale, loadConfig } from '#server/data.ts';
import { getNounEntries } from '#server/nouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const nouns = await getNounEntries(db, isGranted, locale);
    switch (event.context.apiVersion) {
        case 'v1': throw handleDeprecated(event); // As previously discussed, v1 is being depreciated
        // v2 and v3 will return the same thing
        case 'v2':
        case 'v3':
            return nouns;
    }
});
