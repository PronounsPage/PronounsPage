import { SQL } from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Panel, PermissionAreas.External]);

    const db = useDatabase(event);

    const body = await readBody(event);

    await db.get(SQL`
            UPDATE users
            SET timesheets = ${JSON.stringify(body.timesheets)}
            WHERE id = ${user!.id}
        `);

    await auditLog(
        event,
        'team/updated_timesheets',
        {
            timesheets: body.timesheets,
        },
    );

    return 'OK';
});
