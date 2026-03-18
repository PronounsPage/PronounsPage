import z from 'zod';

import Command from '#bin/lib/command.ts';
import Option from '#bin/lib/option.ts';
import { createTranslationFiles } from '#bin/src/translation/functions';

const Create = new Command(
    'create',
    {
        describe: 'Create translation files for a specific locale',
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
            z.string(),
        ),
    ],
    [],
);

Create.handle = async (argv) => {
    await createTranslationFiles(argv.locale);
};

export default Create;
