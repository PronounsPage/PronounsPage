import * as Sentry from '@sentry/node';
import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { version } = useRuntimeConfig();

    const db = useDatabase(event);

    try {
        const { migrationsCount } = await db.get(
            SQL`SELECT COUNT(*) as migrationsCount FROM migrations`,
        ) as { migrationsCount: number };

        return {
            databaseOnline: migrationsCount > 0,
            version,
        };
    } catch (error) {
        console.error(error);
        Sentry.captureException(error);

        throw createError({
            status: 500,
            statusMessage: 'Unexpected server error',
        });
    }
});
