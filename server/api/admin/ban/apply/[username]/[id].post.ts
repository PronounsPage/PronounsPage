import { SQL } from 'sql-template-strings';

import { archiveBan, liftBan } from '#server/ban.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';

interface BanProposalRow {
    id: string;
    userId: string;
    bannedBy: string;
    bannedTerms: string;
    bannedReason: string;
}

export default defineEventHandler(async (event) => {
    const { isGranted, user: authenticatedUser } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username', { decode: true })!;
    const id = getRouterParam(event, 'id', { decode: true })!;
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
                    banSnapshot = ${await profilesSnapshot(db, locale, Normalise.username(username))}
                WHERE id = ${user.id}
            `);
        await archiveBan(db, user);
        await mailer(user.email, 'ban', await loadTranslator(locale), {
            reason: proposal.bannedReason,
            username: Normalise.username(username),
        });
        await auditLog(
            event,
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
            event,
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
