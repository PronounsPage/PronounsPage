import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';
import { usernameRegex } from '#shared/username.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const newUsername = replaceExtension(body.username);

    if (newUsername.length < 4 || newUsername.length > 16 || !newUsername.match(usernameRegex)) {
        await auditLog(event, 'auth/change_username_invalid', { requested: newUsername });
        return { error: 'user.account.changeUsername.invalid' };
    }

    const dbUser = await db.get<UserRow>(SQL`SELECT * FROM users WHERE usernameNorm = ${Normalise.username(newUsername)}`);
    if (dbUser && dbUser.id !== user.id) {
        await auditLog(event, 'auth/change_username_taken', { requested: newUsername });
        return { error: 'user.account.changeUsername.taken' };
    }

    await db.get(SQL`
            UPDATE users
            SET username = ${newUsername}, usernameNorm = ${Normalise.username(newUsername)}
            WHERE id = ${user.id}
        `);

    await resetCards(db, user.id);

    await auditLog(event, 'auth/changed_username', { newUsername });

    return { token: await issueAuthentication(db, getLocale(event), user) };
});
