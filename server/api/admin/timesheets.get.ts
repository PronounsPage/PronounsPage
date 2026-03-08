import { SQL } from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import type { TimesheetDataOptionalDetails } from '#shared/timesheets.ts';
import type { User } from '#shared/user.ts';

interface TimesheetRow {
    username: User['username'];
    timesheets: string;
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

    const timesheetsByUsername: Record<User['username'], TimesheetDataOptionalDetails> = {};
    for (
        const { username, timesheets } of await db.all<TimesheetRow>(SQL`
            SELECT username, timesheets
            FROM users
            WHERE timesheets IS NOT NULL
        `)
    ) {
        const parsedTimesheets = JSON.parse(timesheets) as TimesheetDataOptionalDetails;
        if (!isGranted(PermissionAreas.Org)) {
            delete parsedTimesheets.details;
        }
        timesheetsByUsername[username] = parsedTimesheets;
    }

    return timesheetsByUsername;
});
