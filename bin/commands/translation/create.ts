import type { CommandModule } from 'yargs';

import { createTranslationFiles } from './shared/functions.ts';

export default {
    command: 'create',
    describe: 'Create translation files for a specific locale',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The locale to use for translation',
            type: 'string',
        })
        .usage('Usage: $0 translation create -l <locale>'),
    handler: async (argv) => {
        await createTranslationFiles(argv.locale);
    },
} as CommandModule<object, { locale: string }>;
