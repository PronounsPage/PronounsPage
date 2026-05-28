import { mergeTranslationProposals } from './shared/functions.ts';

import { defineCommand } from '#bin/commands/command.ts';
import locales from '~~/locale/locales.ts';

export default defineCommand({
    command: 'merge',
    describe: 'Merge in pending translation changes',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The locale code with pending translation changes',
            type: 'string',
            choices: locales.map((locale) => locale.code),
        })
        .option('file', {
            alias: 'f',
            demandOption: true,
            describe: 'The .suml file containing the pending translation changes',
            type: 'string',
        })
        .usage('Usage: $0 translation merge -l <locale> -f <file>'),
    handler: async (argv) => {
        await mergeTranslationProposals(argv.locale, argv.file);
    },
});
