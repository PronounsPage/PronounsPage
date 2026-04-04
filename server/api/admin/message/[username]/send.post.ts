import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user: moderatorUser } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const body = await readBody(event);

    if (!body.message) {
        throw createError({
            status: 400,
            statusText: 'Bad request',
        });
    }

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username', { decode: true })!;
    const user = await fetchUserByUsername(db, username);

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    const locale = getLocale(event);
    await db.get(SQL`INSERT INTO user_messages (id, userId, adminId, message) VALUES (
        ${ulid()},
        ${user.id},
        ${moderatorUser!.id},
        ${body.message}
    )`);

    await mailer(user.email, 'modMessage', await loadTranslator(locale), {
        message: body.message,
        username,
        modUsername: moderatorUser!.username,
    });

    await auditLog(
        event,
        'mod/sent_mod_message',
        {
            userId: user.id,
            message: body.message,
        },
    );

    return await fetchModMessages(db, user);
});
