import type { CommandModule } from 'yargs';

import { migrateTranslationFiles, convertExampleSentences } from './shared/migrate.ts';

import locales from '~~/locale/locales.ts';

export default {
    command: 'migrate',
    describe: 'Migrate translation files with respect to schema changes \
        like renamed keys, removed keys, added parameters, format changes',
    handler: async () => {
        await migrateTranslationFiles('_base');
        for (const locale of locales) {
            await migrateTranslationFiles(locale.code);
            await convertExampleSentences(locale.code);
        }
    },
} as CommandModule;
