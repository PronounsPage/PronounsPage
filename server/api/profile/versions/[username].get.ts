import SQL from 'sql-template-strings';

import type { User } from '#shared/user.ts';

export default defineEventHandler(async (event) => {
    const { user: authenticatedUser } = await useAuthentication(event);
    const db = useDatabase(event);

    const usernameNorm = Normalise.username(getRouterParam(event, 'username', { decode: true })!);

    const user = await db.get<Pick<UserRow, 'id'>>(SQL`
            SELECT * FROM users WHERE usernameNorm = ${usernameNorm}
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
            WHERE users.usernameNorm = ${usernameNorm}
        `)
    ).map((x) => x.locale);
});
