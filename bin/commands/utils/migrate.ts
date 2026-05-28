import { defineCommand, projectDir } from '#bin/commands/command.ts';
import { MainDatabase } from '#server/db.ts';

export default defineCommand({
    command: 'migrate',
    describe: 'Migrate database schema and data',
    handler: async () => {
        const db = new MainDatabase();
        await db.migrate({ migrationsPath: `${projectDir}/migrations` });
        await db.close();
    },
});
