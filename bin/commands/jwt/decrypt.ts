import { password } from '@inquirer/prompts';
import type { CommandModule } from 'yargs';

import '#server/setup.ts';
import jwt from '#server/jwt.ts';

const Decrypt: CommandModule = {
    command: 'decrypt',
    describe: 'Decrypt a JWT token',
    handler: async () => {
        const input = await password({
            message: 'Enter the JSON Web Token to decrypt:',
        });

        const domainBase = process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '';

        console.dir(await jwt.validate('_', input, domainBase), { depth: null });
    },
};

export default Decrypt;
