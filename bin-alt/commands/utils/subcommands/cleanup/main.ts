import Accounts from './subcommands/account.ts';
import Audit from './subcommands/audit.ts';
import Images from './subcommands/images.ts';

import Command from '#bin/lib/command.ts';

const Cleanup = new Command(
    'cleanup',
    {
        describe: 'Cleanup utility commands',
    },
    [],
    [
        Accounts,
        Audit,
        Images,
    ],
);

export default Cleanup;
