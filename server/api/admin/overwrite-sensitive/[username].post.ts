import { SQL } from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';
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

    const locale = getLocale(event);

    const body = await readBody(event);

    if (body.sensitive === undefined || !Array.isArray(body.sensitive)) {
        throw createError({
            status: 400,
            statusText: 'Bad request',
        });
    }

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    await db.get(SQL`
            UPDATE profiles
            SET sensitive = ${JSON.stringify(body.sensitive)}
            WHERE userId=${user.id} AND locale=${locale}
        `);

    if (body.sensitive.length) {
        await mailer(user.email, 'sensitiveApplied', await loadTranslator(locale), {
            warnings: body.sensitive.join('; '),
            username,
            modUsername: authenticatedUser!.username,
        });
    }

    await auditLog(
        auditDb,
        { user: authenticatedUser, rawUser },
        'mod/overwrote_content_warnings',
        {
            userId: user.id,
            warnings: body.sensitive,
        },
    );

    return body.sensitive;
});
