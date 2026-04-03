import { getLocale, loadConfig } from '#server/data.ts';
import { getSourcesEntries } from '#server/sources.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const { isGranted } = await useAuthentication(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const pronounsFilter = getQuery(event).pronoun as string | undefined;

    const db = useDatabase(event);
    return await getSourcesEntries(
        db,
        isGranted,
        locale,
        pronounsFilter,
    );
});
