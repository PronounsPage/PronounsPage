import SQL from 'sql-template-strings';

import { config as socialLoginConfig } from '#server/social.ts';
import { now } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const socialLoginTypes = Object.keys(socialLoginConfig).filter((k) => k !== 'defaults');

    const authenticators = await db.all<Pick<AuthenticatorRow, 'type' | 'payload'>>(SQL`
        SELECT type, payload FROM authenticators
        WHERE type IN (SELECT value FROM json_each(${JSON.stringify(socialLoginTypes)}))
        AND userId = ${user.id}
        AND (validUntil IS NULL OR validUntil > ${now()})
    `);

    return Object.fromEntries(authenticators.map((authenticator) => {
        return [authenticator.type, JSON.parse(authenticator.payload) as Record<string, string>];
    }));
});
