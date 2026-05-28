import { editor } from '@inquirer/prompts';

import '#server/setup.ts';
import { defineCommand } from '#bin/commands/command.ts';
import jwt from '#server/jwt.ts';

export default defineCommand({
    command: 'encrypt',
    describe: 'Encrypt a JWT token',
    handler: async () => {
        if (process.platform === 'win32') {
            console.error('The encrypt command is not supported on Windows due to limitations with the editor prompt. \
                Please use the decrypt command instead.');
            process.exit(1);
        }

        process.env.EDITOR = process.env.EDITOR || 'nano';

        const input = await editor({
            waitForUserInput: true,
            message: 'Enter the JSON payload to encrypt:',
        });

        if (!input) {
            console.error('No input provided. Aborting.');
            console.error('Please make sure your editor supports inline editing.');
            process.exit(1);
        }

        const domainBase = process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '';

        console.log(await jwt.sign('_', JSON.parse(input), '365d', domainBase));
    },
});
