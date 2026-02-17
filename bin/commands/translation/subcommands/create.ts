import Command from 'lib/command';
import Option from 'lib/option';
import { createTranslationFiles } from 'src/translation/functions';
import z from 'zod';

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
