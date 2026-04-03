import SQL from 'sql-template-strings';

import { lookup as socialLookup } from '#server/social.ts';

export default defineEventHandler(async (event) => {
    // NOTE: no need to version this :)
    const db = useDatabase(event);

    const provider = getRouterParam(event, 'provider')!;
    const identifier = getRouterParam(event, 'identifier')!.trim();
    const fields = socialLookup[provider];

    if (fields === undefined || !identifier) {
        throw createError({
            statusCode: 400,
            statusText: 'Unsupported provider',
        });
    }

    const row = await db.get<{ username: string }>(SQL`
        SELECT u.username
            FROM social_lookup l
            LEFT JOIN users u on l.userId = u.id
        WHERE l.provider = ${provider}
            AND l.identifier = ${identifier}
    `);

    return row ? { username: row.username } : null;
});
