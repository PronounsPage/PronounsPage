import fs from 'node:fs';

import { loadSumlFromBase } from '../loader.ts';
import { rootDir } from '../paths.ts';

import type { Config } from '~/locale/config.ts';
import type { Translations } from '~/locale/translations.ts';
import { type LocaleDataRecord, MultiLocaleTranslator } from '~/src/translator/index.ts';

export function createMultiLocaleTranslator(): MultiLocaleTranslator {
    const locales = fs.readdirSync(`${rootDir}/locale`, { withFileTypes: true });
    const localeData: LocaleDataRecord = {};

    for (const locale of locales) {
        if (!locale.isDirectory()) {
            continue;
        }

        localeData[locale.name] = {
            translations: loadSumlFromBase(
                `locale/${locale.name}/translations`,
            ) as Translations,
            config: loadSumlFromBase(`locale/${locale.name}/config`) as Config,
        };
    }

    return new MultiLocaleTranslator(localeData, '_base');
}
