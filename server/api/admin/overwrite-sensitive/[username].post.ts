import { SQL } from 'sql-template-strings';

import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user: authenticatedUser } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username', { decode: true })!;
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
        event,
        'mod/overwrote_content_warnings',
        {
            userId: user.id,
            warnings: body.sensitive,
        },
    );

    return body.sensitive;
});
