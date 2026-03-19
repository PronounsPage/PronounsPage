import type { CommandModule } from 'yargs';

import { mergeTranslationProposals } from './shared/functions.ts';

import locales from '~~/locale/locales.ts';

export default {
    command: 'merge',
    describe: 'Merge in pending translation changes',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The locale to use for translation',
            type: 'string',
            choices: locales.map((locale) => locale.code),
        })
        .option('file', {
            alias: 'f',
            demandOption: true,
            describe: 'The file to use for translation',
            type: 'string',
        })
        .usage('Usage: $0 translation merge -l <locale> -f <file>'),
    handler: async (argv) => {
        await mergeTranslationProposals(argv.locale, argv.file);
    },
} as CommandModule<object, { locale: string; file: string }>;
