import type { CommandModule } from 'yargs';

import { MainDatabase } from '#server/db.ts';

const Migrate: CommandModule = {
    command: 'migrate',
    describe: 'Migrate database scripts',
    handler: async () => {
        const __dirname = process.cwd();
        const db = new MainDatabase();
        await db.migrate({ migrationsPath: `${__dirname}/migrations` });
        await db.close();
    },
};

export default Migrate;
