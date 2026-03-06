import { SQL } from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import type { Timesheet, TimesheetData } from '#shared/timesheets.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    if (!isGranted([PermissionAreas.Panel, PermissionAreas.External])) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);

    const ts = (
        await db.get<{ timesheets: string }>(
            SQL`SELECT timesheets FROM users WHERE id = ${user!.id}`,
        )
    )!.timesheets;

    return ts ? JSON.parse(ts) as TimesheetData : null;
});
