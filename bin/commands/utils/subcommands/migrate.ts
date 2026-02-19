import Command from 'lib/command';

import { MainDatabase } from '~~/server/db.ts';

const Migrate = new Command(
    'migrate',
    {
        describe: 'Migrate database scripts',
    },
    [],
    [],
);

Migrate.handle = async (_argv) => {
    const db = new MainDatabase();
    await db.migrate({ migrationsPath: `${process.cwd()}/migrations` });
    await db.close();
};

export default Migrate;
