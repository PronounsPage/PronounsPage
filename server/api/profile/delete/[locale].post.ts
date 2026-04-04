import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    const locale = getRouterParam(event, 'locale', { decode: true }) as string;

    if (!user) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing user',
        });
    }

    await db.get(
        SQL`DELETE FROM profiles WHERE userId = ${user.id} AND locale = ${locale}`,
    );

    await auditLog(event, 'profile/deleted', { locale });
});
