import SQL from 'sql-template-strings';
import { decodeTime } from 'ulid';

import type { StatRow } from '#server/admin.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const locale = getRouterParam(event, 'locale');

    if (!isGranted([PermissionAreas.Users, PermissionAreas.Community])) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const formatDate = Intl.DateTimeFormat('en-GB', {
        dateStyle: 'short',
        timeZone: 'UTC',
    }).format;

    const db = useDatabase(event);

    const stats: Record<string, number> = {};
    await db.each<Pick<StatRow, 'id' | 'users'>>(
        SQL`SELECT id, users FROM stats WHERE locale = ${locale} ORDER BY id ASC`,
        (_err, { id, users }) => {
            const date = formatDate(new Date(decodeTime(id)));
            stats[date] = users; // overwrite with the latest one for the day
        },
    );

    const incrementsChart: Record<string, number> = {};
    let prevUsers = null;
    for (const [date, users] of Object.entries(stats)) {
        incrementsChart[date] = prevUsers === null
            ? users
            : users - prevUsers;

        prevUsers = users;
    }

    return incrementsChart;
});
