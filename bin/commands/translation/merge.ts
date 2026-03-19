import type { ArgumentsCamelCase, CommandModule } from 'yargs';

import { mergeTranslationProposals } from './shared/functions.ts';
import locales from '~~/locale/locales.ts';

type Args = {
    locale: string;
    file: string;
};

const Merge: CommandModule<object, Args> = {
    command: 'merge',
    describe: 'Merge in pending translation changes',
    builder: (yargs) =>
        yargs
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
            }),
    handler: async ({ locale, file }: ArgumentsCamelCase<Args>) => {
        await mergeTranslationProposals(locale, file);
    },
};

export default Merge;
