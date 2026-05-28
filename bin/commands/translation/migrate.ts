import { migrateTranslationFiles } from './shared/migrate.ts';

import { defineCommand } from '#bin/commands/command.ts';
import locales from '~~/locale/locales.ts';

export default defineCommand({
    command: 'migrate',
    describe: 'Migrate translation files with respect to schema changes \
        like renamed keys, removed keys, added parameters, format changes',
    handler: async () => {
        await migrateTranslationFiles('_base');
        for (const locale of locales) {
            await migrateTranslationFiles(locale.code);
        }
    },
});
