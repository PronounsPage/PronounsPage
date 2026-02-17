import Command from 'lib/command';
import { createTranslationFiles } from 'src/translation/functions.ts';

import Options from './options.ts';

const Create = new Command(
    'create',
    {
        describe: 'Create translation files for a specific locale',
    },
    Options,
    [],
);

Create.handle = async (argv) => {
    await createTranslationFiles(argv.locale);
};

export default Create;
