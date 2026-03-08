import { promisify } from 'node:util';
import zlib from 'node:zlib';

import { SQL } from 'sql-template-strings';

import type { AuditLogEntry } from '#shared/classes.ts';
import { PermissionAreas } from '#shared/helpers.ts';

const gunzip = promisify(zlib.gunzip);

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Superuser)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const username = getRouterParam(event, 'username');
    const id = getRouterParam(event, 'id');

    const auditDb = useAuditDatabase(event);

    const entries = await auditDb.all<AuditLogEntry>(SQL`
            SELECT * FROM audit_log
            WHERE username = ${username} OR userId = ${id} OR aboutUserId = ${id}
            ORDER BY id DESC
        `);

    return await Promise.all(
        entries.map(async (entry) => {
            const payload = entry.payload ? JSON.parse((await gunzip(entry.payload)).toString()) : null;
            return { ...entry, payload };
        }),
    );
});
