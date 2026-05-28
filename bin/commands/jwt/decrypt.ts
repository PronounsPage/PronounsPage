import { password } from '@inquirer/prompts';

import '#server/setup.ts';
import { defineCommand } from '#bin/commands/command.ts';
import jwt from '#server/jwt.ts';

export default defineCommand({
    command: 'decrypt',
    describe: 'Decrypt a JWT token',
    handler: async () => {
        const input = await password({
            message: 'Enter the JSON Web Token to decrypt:',
        });

        const domainBase = process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '';

        console.dir(await jwt.validate('_', input, domainBase), { depth: null });
    },
});
