import z from 'zod';

import Command from '#bin/lib/command.ts';
import Option from '#bin/lib/option.ts';
import { warnInactive, removeWarned } from '#bin/src/utils/cleanupAccounts.ts';
import { MainDatabase } from '#server/db.ts';

const Accounts = new Command(
    'accounts',
    {
        describe: 'Cleanup inactive accounts',
    },
    [
        new Option(
            'execute',
            {
                alias: 'e',
                demandOption: false,
                describe: 'Actually execute the cleanup instead of doing a dry run',
                type: 'boolean',
                default: false,
            },
            z.boolean().default(false),
        ),
    ],
    [],
);

Accounts.handle = async (argv) => {
    console.log(argv.execute ? 'WILL EXECUTE!' : 'Dry run');

    const db = new MainDatabase();

    await db.get('PRAGMA foreign_keys = ON');

    await warnInactive(db, argv.execute);
    await removeWarned(db, argv.execute);

    await db.close();
};

export default Accounts;
