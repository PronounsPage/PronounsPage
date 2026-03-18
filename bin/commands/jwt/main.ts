import Decrypt from './subcommands/decrypt.ts';
import Encrypt from './subcommands/encrypt.ts';

import Command from '#bin/lib/command.ts';

export default new Command(
    'jwt',
    {
        describe: 'JSON Web Token utilities',
    },
    [],
    [
        Encrypt,
        Decrypt,
    ],
);
