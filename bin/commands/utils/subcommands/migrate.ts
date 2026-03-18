import Command from '#bin/lib/command.ts';
import { __dirname } from '#bin/src/utils/base.ts';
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
    await db.migrate({ migrationsPath: `${__dirname}/migrations` });
    await db.close();
};

export default Migrate;
