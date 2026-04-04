import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    const id = getRouterParam(event, 'id', { decode: true })!;

    const blockedUser = await db.get<UserRow>(SQL`SELECT * FROM users WHERE id = ${id}`);
    if (!user || !blockedUser || user.id === blockedUser.id) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await db.get(SQL`
        DELETE FROM block_connections
        WHERE from_userId = ${user.id}
            AND to_userId = ${blockedUser.id}
    `);

    return null;
});
