import Command from 'lib/command';

import Decrypt from './subcommands/decrypt.ts';
import Encrypt from './subcommands/encrypt.ts';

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
