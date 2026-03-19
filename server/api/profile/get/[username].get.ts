import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';
import type { User } from '#shared/user.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const { user: authenticatedUser, isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const username = getRouterParam(event, 'username') as string;

    const locale = getLocale(event);

    const user = await db.get<UserRow>(SQL`
            SELECT
                users.id,
                users.username,
                users.email,
                users.avatarSource,
                users.bannedReason,
                users.bannedTerms,
                users.bannedBy,
                users.roles NOT IN ('', '*-external') AS team,
                users.personally
            FROM users
            WHERE users.usernameNorm = ${Normalise.profile(username)}
        `);

    if (!user) {
        throw createError({
            statusCode: 404,
            statusText: 'User not found',
        });
    }

    return await fetchProfilesRoute(
        {
            user: authenticatedUser!,
            username: Normalise.profile(username),
            isGranted,
            query: await getQuery(event),
            db,
        },
        locale,
        user as User,
    );
});
