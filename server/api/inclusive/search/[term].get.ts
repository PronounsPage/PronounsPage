import SQL from 'sql-template-strings';

import { sortClearedLinkedText, PermissionAreas } from '#shared/helpers.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import type { InclusiveRowWithAuthor } from '~~/server/inclusive.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'inclusive');

    const { isGranted } = await useAuthentication(event);

    const term = `%${getRouterParam(event, 'term')}%`;
    const db = useDatabase();
    return sortClearedLinkedText(await db.all<InclusiveRowWithAuthor>(SQL`
        SELECT i.*, u.username AS author FROM inclusive i
        LEFT JOIN users u ON i.author_id = u.id
        WHERE i.locale = ${locale}
        AND i.approved >= ${isGranted(PermissionAreas.Inclusive) ? 0 : 1}
        AND i.deleted = 0
        AND (i.insteadOf like ${term} OR i.say like ${term})
        ORDER BY i.approved, i.insteadOf
    `), 'insteadOf');
});
