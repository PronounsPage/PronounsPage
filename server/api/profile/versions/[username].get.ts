import SQL from 'sql-template-strings';

import type { UserRow } from '#server/express/user.ts';
import type { User } from '#shared/user.ts';

export default defineEventHandler(async (event) => {
    const { user: authenticatedUser } = await useAuthentication(event);
    const db = useDatabase(event);

    const username = getRouterParam(event, 'username') as string;

    const user = await db.get<Pick<UserRow, 'id'>>(SQL`
            SELECT * FROM users WHERE usernameNorm = ${normaliseProfile(username)}
        `);
    if (await isUserBlocked(db, authenticatedUser ?? ({} as User), user ?? {})) {
        return [];
    }

    return (
        await db.all<Pick<ProfileRow, 'locale'>>(SQL`
            SELECT
                profiles.locale
            FROM users
                LEFT JOIN profiles ON profiles.userId = users.id
            WHERE users.usernameNorm = ${normaliseProfileWithLink(username)}
        `)
    ).map((x) => x.locale);
});
