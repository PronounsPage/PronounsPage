import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { fetchModMessages } from '#server/admin.ts';
import { auditLog } from '#server/audit.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';
import { fetchUserByUsername } from '#server/user.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user: moderatorUser } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const body = await readBody(event);

    if (!body.message) {
        throw createError({
            status: 400,
            statusText: 'Bad request',
        });
    }

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username')!;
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

    await auditLog(event.context.auditDb, { user: moderatorUser }, 'mod/sent_mod_message', {
        userId: user.id,
        message: body.message,
    });

    return await fetchModMessages(db, user);
});
