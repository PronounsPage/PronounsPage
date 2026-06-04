import fs from 'node:fs/promises';

import { defineCommand, projectDir } from '#bin/commands/command.ts';
import { loadDocument, remove, saveDocument } from '#bin/commands/translation/shared/functions.ts';
import { loadSuml } from '#server/loader.ts';
import { deepListKeys } from '#shared/helpers.ts';
import { listMissingTranslations } from '#shared/translations/missingTranslations.ts';
import type { Config } from '~~/locale/config.ts';
import type { Translations } from '~~/locale/translations.ts';

export default defineCommand({
    command: 'create',
    describe: 'Create translation files for a new locale',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The code for the new locale',
            type: 'string',
        })
        .usage('Usage: $0 translation create -l <locale>'),
    handler: async (argv) => {
        const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');
        const config = await loadSuml<Config>('locale/_base/config.suml');

        const configDocument = await loadDocument('locale/_base/config.suml');
        const translationsDocument = await loadDocument('locale/_base/translations.suml');

        const requiredTranslationKeys = listMissingTranslations({}, baseTranslations, config);
        for (const key of deepListKeys(baseTranslations)) {
            if (!requiredTranslationKeys.includes(key)) {
                remove(translationsDocument, key.split('.'));
            }
        }

        await fs.mkdir(`${projectDir}/locale/${argv.locale}`, { recursive: true });
        await saveDocument(`locale/${argv.locale}/config.suml`, configDocument);
        await saveDocument(`locale/${argv.locale}/translations.suml`, translationsDocument);
    },
});
