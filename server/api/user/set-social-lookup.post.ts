import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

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

    await db.get(SQL`
            UPDATE users
            SET socialLookup = ${body.socialLookup ? 1 : 0}
            WHERE id = ${user.id}
        `);

    if (body.socialLookup) {
        for (const authenticator of await findAuthenticatorsByUser(db, user)) {
            await saveAuthenticatorSocialLookup(db, authenticator);
        }
        await auditLog(event, 'auth/enabled_social_lookup');
    } else {
        await db.get(SQL`
                DELETE FROM social_lookup
                WHERE userId = ${user.id}
            `);
        await auditLog(event, 'auth/disabled_social_lookup');
    }

    return { token: await issueAuthentication(db, getLocale(event), user) };
});
