import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const username = getRouterParam(event, 'username')!;
    const db = useDatabase(event);
    const row = await db.get<{ activeSubscription: 0 | 1 } | undefined>(SQL`
        SELECT activeSubscription
        FROM users
        WHERE usernameNorm = ${Normalise.profile(username)}
    `);
    return row ? !!row.activeSubscription : false;
});
