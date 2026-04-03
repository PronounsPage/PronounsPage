import { getLocale, loadConfig } from '#server/data.ts';
import { getSourcesEntries } from '#server/sources.ts';

export default defineEventHandler(async (event) => {
    // Note: no need to version this :)
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const pronounsFilter = getQuery(event).pronoun as string | undefined;

    const db = useDatabase(event);
    return await getSourcesEntries(
        db,
        (..._: Parameters<IsGrantedFn>) => false, // Always return false as this is a PUBLIC route
        locale,
        pronounsFilter,
    );
});
