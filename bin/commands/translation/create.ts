import { createTranslationFiles } from './shared/functions.ts';

import { defineCommand } from '#bin/commands/command.ts';

export default defineCommand({
    command: 'create',
    describe: 'Create translation files for a new locale',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The code for the new locale',
            type: 'string',
        })
        .usage('Usage: $0 translation create -l <locale>'),
    handler: async (argv) => {
        await createTranslationFiles(argv.locale);
    },
});
