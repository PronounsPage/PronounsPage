import SQL from 'sql-template-strings';

export default defineEventHandler(async (event): Promise<Record<string, string>> => {
    const db = useDatabase(event);
    const keys = await db.all<{ key: string }>(SQL`
        SELECT trim(key) AS key
        FROM terms
        WHERE key IS NOT NULL
            AND deleted = 0
            AND approved = 1
        GROUP BY key
        ORDER BY key
    `);

    return Object.fromEntries(keys.map((k) => [k.key, k.key]));
});
