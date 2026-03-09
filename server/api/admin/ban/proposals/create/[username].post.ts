import { SQL } from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import { fetchUserByUsername } from '#server/user.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user: authenticatedUser, rawUser } = await useAuthentication(event);
    if (!isGranted([PermissionAreas.Users, PermissionAreas.Community])) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const username = getRouterParam(event, 'username')!;
    const user = await fetchUserByUsername(db, username);

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    const body: { reason?: string; terms: string[] } = await readBody(event);

    if (body.reason) {
        if (!body.terms.length) {
            throw createError({
                status: 400,
                statusText: 'Terms are required',
            });
        }
        await db.get(SQL`
                DELETE FROM ban_proposals
                WHERE userId = ${user.id} AND bannedBy = ${authenticatedUser!.id}
            `);
        await db.get(SQL`
                INSERT INTO ban_proposals (id, userId, bannedBy, bannedTerms, bannedReason) VALUES (
                    ${ulid()}, ${user.id},
                    ${authenticatedUser!.id}, ${body.terms.join(',')}, ${body.reason}
                )`);
        await auditLog(
            auditDb,
            { user: authenticatedUser, rawUser },
            'mod/proposed_ban',
            {
                userId: user.id,
                terms: body.terms,
                reason: body.reason,
            },
        );
    } else {
        await db.get(SQL`
                DELETE FROM ban_proposals
                WHERE userId = ${user.id} AND bannedBy = ${authenticatedUser!.id}
            `);
        await auditLog(
            auditDb,
            { user: authenticatedUser, rawUser },
            'mod/cancelled_ban_proposal',
            {
                userId: user.id,
            },
        );
    }

    return true;
});
