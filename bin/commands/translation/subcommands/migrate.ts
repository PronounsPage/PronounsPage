import Command from 'lib/command';
import { migrateTranslationFiles } from 'src/translation/migrate';

import Options from './options.ts';

import locales from '~~/locale/locales.ts';

const Migrate = new Command(
    'migrate',
    {
        describe: 'Migrate translation files with respect to schema changes ' +
            'like renamed keys, removed keys, added parameters, format changes',
    },
    Options,
    [],
);

Migrate.handle = async (_argv) => {
    await migrateTranslationFiles('_base');
    for (const locale of locales) {
        await migrateTranslationFiles(locale.code);
    }
};

export default Migrate;
