import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import { linkOtherVersions } from '#server/sources.ts';

export default defineEventHandler(async (event) => {
    // Note: no need to version this :)
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const id = getRouterParam(event, 'id');
    const db = useDatabase(event);
    return await linkOtherVersions(
        db,
        (..._: Parameters<IsGrantedFn>) => false, // Always return false as this is a PUBLIC route
        locale,
        await db.all(SQL`
            SELECT s.*, u.username AS submitter FROM sources s
            LEFT JOIN users u ON s.submitter_id = u.id
            WHERE s.locale = ${locale}
            AND s.deleted = 0
            AND s.approved >= 1
            AND s.id = ${id}
        `),
    );
});
