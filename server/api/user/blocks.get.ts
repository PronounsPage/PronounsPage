import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const rows = await db.all<{ id: string; to_userId: string; to_username: string }[]>(SQL`
            SELECT b.id, b.to_userId, u.username AS to_username
            FROM block_connections b
            LEFT JOIN users u ON b.to_userId = u.id
            WHERE from_userId = ${user.id}
            ORDER BY b.id DESC
        `);

    return rows;
});
