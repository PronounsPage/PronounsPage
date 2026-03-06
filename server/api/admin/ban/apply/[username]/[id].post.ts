import { SQL } from 'sql-template-strings';

import { fetchBanProposals } from '#server/admin.ts';
import { auditLog } from '#server/audit.ts';
import { archiveBan, liftBan } from '#server/ban.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import { profilesSnapshot } from '#server/express/profile.ts';
import mailer from '#server/mailer.ts';
import { fetchUserByUsername, normalise } from '#server/user.ts';
import { PermissionAreas } from '#shared/helpers.ts';

interface BanProposalRow {
    id: string;
    userId: string;
    bannedBy: string;
    bannedTerms: string;
    bannedReason: string;
}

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
    const id = getRouterParam(event, 'id')!;
    const user = await fetchUserByUsername(db, username);

    const locale = getLocale(event);

    const proposals = await fetchBanProposals(db, user!.id);

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    if (id && id !== '0') {
        if (!isGranted(PermissionAreas.Superuser) && proposals.length < 2) {
            throw createError({
                status: 401,
                statusText: 'Unauthorised',
            });
        }
        const proposal = await db.get<BanProposalRow>(SQL`SELECT * FROM ban_proposals WHERE id = ${id}`);

        if (!proposal || proposal.userId !== user.id) {
            throw createError({
                status: 400,
                statusText: 'Invalid ban proposal id',
            });
        }

        await db.get(SQL`
                UPDATE users
                SET bannedReason = ${proposal.bannedReason},
                    bannedTerms = ${proposal.bannedTerms},
                    bannedBy = ${authenticatedUser!.id},
                    banSnapshot = ${await profilesSnapshot(db, locale, normalise(username))}
                WHERE id = ${user.id}
            `);
        await archiveBan(db, user);
        await mailer(user.email, 'ban', await loadTranslator(locale), {
            reason: proposal.bannedReason,
            username: normalise(username),
        });
        await auditLog(
            auditDb,
            { user: authenticatedUser, rawUser },
            'mod/banned',
            {
                userId: user.id,
                terms: proposal.bannedTerms,
                reason: proposal.bannedReason,
            },
        );
    } else {
        await db.get(SQL`
                UPDATE users
                SET bannedReason = null,
                    bannedBy = ${authenticatedUser!.id}
                WHERE id = ${user.id}
            `);
        await auditLog(
            auditDb,
            { user: authenticatedUser, rawUser },
            'mod/unbanned',
            {
                userId: user.id,
            },
        );
        await liftBan(db, user);
    }

    await db.get(SQL`
            UPDATE reports
            SET isHandled = 1
            WHERE userId = ${user.id}
        `);

    return true;
});
