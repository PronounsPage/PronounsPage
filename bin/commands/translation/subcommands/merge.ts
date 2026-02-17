import Command from 'lib/command';
import Option from 'lib/option';
import { mergeTranslationProposals } from 'src/translation/functions';
import z from 'zod';

import locales from '~~/locale/locales.ts';

const Merge = new Command(
    'merge',
    {
        describe: 'Merge in pending translation changes',
    },
    [
        new Option(
            'locale',
            {
                alias: 'l',
                demandOption: true,
                describe: 'The locale to use for translation',
                type: 'string',
            },
            z.enum(locales.map((locale) => locale.code)).default('en'),
        ),
        new Option(
            'file',
            {
                alias: 'f',
                demandOption: true,
                describe: 'The file to use for translation',
                type: 'string',
            },
            z.string(),
        ),
    ],
    [],
);

Merge.handle = async (argv) => {
    await mergeTranslationProposals(argv.locale, argv.file);
};

export default Merge;
