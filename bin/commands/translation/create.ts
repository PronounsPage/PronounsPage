import type { ArgumentsCamelCase, CommandModule } from 'yargs';

import { createTranslationFiles } from './shared/functions.ts';

type Args = {
    locale: string;
};

const Create: CommandModule<object, Args> = {
    command: 'create',
    describe: 'Create translation files for a specific locale',
    builder: (yargs) =>
        yargs.option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The locale to use for translation',
            type: 'string',
        }),
    handler: async ({ locale }: ArgumentsCamelCase<Args>) => {
        await createTranslationFiles(locale);
    },
};

export default Create;
