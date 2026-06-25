import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import { linkOtherVersions } from '#server/terms.ts';
import type { TermRowWithAuthor } from '#server/terms.ts';
import { sortClearedEntryKeys, PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const { isGranted } = await useAuthentication(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const term = `%${getRouterParam(event, 'term', { decode: true })}%`;
    const db = useDatabase(event);
    return await linkOtherVersions(
        db,
        isGranted,
        locale,
        sortClearedEntryKeys(await db.all<TermRowWithAuthor>(SQL`
                SELECT i.*, u.username AS author FROM terms i
                LEFT JOIN users u ON i.author_id = u.id
                WHERE i.locale = ${locale}
                AND i.approved >= ${isGranted(PermissionAreas.Terms) ? 0 : 1}
                AND i.deleted = 0
                AND (i.term like ${term} OR i.original like ${term})
            `), 'term', locale),
    );
});
