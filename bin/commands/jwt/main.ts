import Decrypt from './subcommands/decrypt.ts';
import Encrypt from './subcommands/encrypt.ts';

import Command from '#bin/lib/command.ts';

const JWT = new Command(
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

export default JWT;
