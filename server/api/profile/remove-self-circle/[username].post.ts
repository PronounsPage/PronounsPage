import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import type { UserRow } from '#server/utils/user.ts';

export default defineEventHandler(async (event) => {
    const { user: authenticatedUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const username = getRouterParam(event, 'username') as string;

    if (!authenticatedUser) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }
    const user = await db.get<Pick<UserRow, 'id'>>(SQL`
            SELECT id FROM users WHERE usernameNorm = ${normaliseProfile(username)}
        `);
    if (!user) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing user',
        });
    }

    await db.get(SQL`
            DELETE FROM user_connections WHERE to_userId = ${authenticatedUser.id} AND from_profileId IN (
                SELECT id FROM profiles WHERE userId = ${user.id}
            )
        `);

    await auditLog(
        auditDb,
        { user: authenticatedUser },
        'profile/removed_self_from_circle',
        {
            userId: user.id,
        },
    );

    return 'OK';
});
