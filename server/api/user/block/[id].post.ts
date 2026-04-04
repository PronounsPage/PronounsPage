import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    const id = getRouterParam(event, 'id', { decode: true });

    const blockedUser = await db.get<UserRow>(SQL`SELECT * FROM users WHERE id = ${id}`);

    if (!user || !blockedUser || user.id === blockedUser.id) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await db.get(SQL`
            INSERT INTO block_connections (id, from_userId, to_userId)
            VALUES (${ulid()}, ${user.id}, ${blockedUser.id})
        `);

    await db.get(SQL`
            DELETE FROM user_connections
            WHERE (
                from_profileId IN (
                    SELECT id FROM profiles WHERE userId = ${user.id}
                ) AND
                to_userId = ${blockedUser.id}
            ) OR (
                from_profileId IN (
                    SELECT id FROM profiles WHERE userId = ${blockedUser.id}
                ) AND
                to_userId = ${user.id}
            )
        `);

    return null;
});
