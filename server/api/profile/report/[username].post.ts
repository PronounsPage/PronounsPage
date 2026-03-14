import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';
import type { UserRow } from '#server/utils/user.ts';

export default defineEventHandler(async (event) => {
    const { user: authenticatedUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const username = getRouterParam(event, 'username') as string;
    const body = await readBody(event);

    const user = await db.get<Pick<UserRow, 'id'>>(SQL`
            SELECT id FROM users WHERE usernameNorm = ${normaliseProfile(username)}
        `);

    if (!user) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing user',
        });
    }
    if (!body.comment) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing comment',
        });
    }

    const locale = getLocale(event);

    await db.get(SQL`
            INSERT INTO reports (id, userId, reporterId, isAutomatic, comment, isHandled, snapshot)
            VALUES (
                ${ulid()}, ${user.id}, ${authenticatedUser!.id}, 0,
                ${body.comment}, 0, ${await profilesSnapshot(db, locale, normaliseProfile(username))}
            );
        `);

    await auditLog(auditDb, { user: authenticatedUser }, 'mod/reported', {
        userId: user.id,
        comment: body.comment,
    });

    return 'OK';
});
