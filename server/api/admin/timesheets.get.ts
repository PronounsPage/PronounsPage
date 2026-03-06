import { SQL } from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';

interface TimesheetRow {
    username: string;
    timesheets: string | Record<string, string>;
}

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted([PermissionAreas.Panel, PermissionAreas.External])) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);

    const timesheetsByUsername: Record<string, string> = {};
    for (
        const data of await db.all<TimesheetRow>(SQL`
            SELECT username, timesheets
            FROM users
            WHERE timesheets IS NOT NULL
        `)
    ) {
        data.timesheets = JSON.parse(data.timesheets as string);
        if (!isGranted(PermissionAreas.Org)) {
            delete (data.timesheets as Record<string, string>).details;
        }
        timesheetsByUsername[data.username] = data.timesheets as string;
    }

    return timesheetsByUsername;
});
