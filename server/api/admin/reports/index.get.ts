import SQL from 'sql-template-strings';
import { encodeTime } from 'ulid';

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

    const cutoff = encodeTime(Date.now() - 3 * 31 * 24 * 60 * 60 * 1000, 10) + '0'.repeat(16);

    const db = useDatabase(event);
    return await db.all<Omit<AbuseReport, 'snapshot'>>(SQL`
        SELECT reports.id, group_concat(p.locale) as profiles,
            sus.username AS susUsername, reporter.username AS reporterUsername,
            reports.comment, reports.isAutomatic, reports.isHandled
        FROM reports
            LEFT JOIN users sus ON reports.userId = sus.id
            LEFT JOIN users reporter ON reports.reporterId = reporter.id
            LEFT JOIN profiles p on sus.id = p.userId
        WHERE reports.id > ${cutoff}
            AND sus.username IS NOT NULL
        GROUP BY reports.id
        ORDER BY min(reports.isHandled) ASC, min(reports.isAutomatic) ASC, reports.id ASC
    `);
});
