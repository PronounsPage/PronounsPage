import SQL from 'sql-template-strings';

import { now } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    const provider = getRouterParam(event, 'provider', { decode: true });

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const auth = await db.get<Pick<AuthenticatorRow, 'id'>>(SQL`
            SELECT id FROM authenticators
            WHERE type = ${provider}
            AND userId = ${user.id}
            AND (validUntil IS NULL OR validUntil > ${now()})
        `);

    await invalidateAuthenticator(db, auth!.id);

    await db.get(SQL`
        DELETE FROM social_lookup
        WHERE userId = ${user.id}
        AND provider = ${provider}
    `);

    await auditLog(event, 'auth/disconnected', { type: provider });

    return 'OK';
});
