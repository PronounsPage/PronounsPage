import SQL from 'sql-template-strings';

import type { AbuseReport } from '#shared/classes.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const id = getRouterParam(event, 'id');
    return await db.all<Omit<AbuseReport, 'profiles'>>(SQL`
        SELECT reports.id, sus.username AS susUsername,
            reporter.username AS reporterUsername,
            reports.comment, reports.isAutomatic,
            reports.isHandled, reports.snapshot
        FROM reports
            LEFT JOIN users sus ON reports.userId = sus.id
            LEFT JOIN users reporter ON reports.reporterId = reporter.id
        WHERE reports.userId = ${id}
        ORDER BY reports.isHandled ASC, reports.id DESC
    `);
});
