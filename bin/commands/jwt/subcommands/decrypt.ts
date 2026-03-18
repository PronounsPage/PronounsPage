import { password } from '@inquirer/prompts';

import Command from '#bin/lib/command.ts';
import '~~/server/setup.ts';
import jwt from '~~/server/jwt.ts';

const Decrypt = new Command(
    'decrypt',
    {
        describe: 'Decrypt a JWT token',
    },
    [],
    [],
);

Decrypt.handle = async (_argv) => {
    const input = await password({
        message: 'Enter the JSON Web Token to decrypt:',
    });

    const domainBase = process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '';

    console.dir(await jwt.validate('_', input, domainBase), { depth: null });
};

export default Decrypt;
