import Command from 'lib/command';
import Option from 'lib/option';
import { warnInactive, removeWarned } from 'src/utils/cleanupAccounts';
import z from 'zod';

import { MainDatabase } from '~~/server/db.ts';

const CleanupAccounts = new Command(
    'cleanupAccounts',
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

CleanupAccounts.handle = async (argv) => {
    console.log(argv.execute ? 'WILL EXECUTE!' : 'Dry run');

    const db = new MainDatabase();

    await db.get('PRAGMA foreign_keys = ON');

    await warnInactive(db, argv.execute);
    await removeWarned(db, argv.execute);

    await db.close();
};

export default CleanupAccounts;
