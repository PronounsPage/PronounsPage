import { LegacyTranslator } from './LegacyTranslator.ts';
import type { LocaleTranslator } from './LocaleTranslator.ts';
import { MessageFormatTranslator } from './MessageFormatTranslator.ts';

import type { Config } from '~/locale/config.ts';
import type { Translations } from '~/locale/translations.ts';

/**
 * Creates a translator for the given translation table and locale
 * configuration. The translator will use the appropriate translation
 * format based on the configuration.
 *
 * @param translations The translation table to use.
 * @param config The locale configuration to use.
 * @returns A translator for the given translations.
 */
export function createTranslator(
    translations: Translations,
    config: Config,
): LocaleTranslator {
    if (config.localization?.syntax === 'messageformat2') {
        return new MessageFormatTranslator(translations, config);
    }
    return new LegacyTranslator(translations);
}
