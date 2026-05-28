import { defineCommand } from '#bin/commands/command.ts';
import { MainDatabase } from '#server/db.ts';

export default defineCommand({
    command: 'migrate',
    describe: 'Migrate database schema and data',
    handler: async () => {
        const __dirname = process.cwd();
        const db = new MainDatabase();
        await db.migrate({ migrationsPath: `${__dirname}/migrations` });
        await db.close();
    },
});
