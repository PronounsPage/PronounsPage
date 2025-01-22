import type { Config } from '~/locale/config.ts';
import type { Translations } from '~/locale/translations.ts';

/**
 * A locale key (e.g. 'nn', 'en', etc.).
 */
export type LocaleKey = string;

/**
 * The translations and configuration for a single locale.
 */
export interface LocaleData {
    translations: Translations;
    config: Config;
}

/**
 * A record of all locale data, keyed by locale identifier.
 */
export type LocaleDataRecord = { [key: string]: LocaleData };
