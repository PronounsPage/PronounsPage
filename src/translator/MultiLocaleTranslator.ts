import * as Sentry from '@sentry/browser';

import type { LocaleScopedTranslator } from './LocaleScopedTranslator.ts';
import type { LocaleTranslator } from './LocaleTranslator.ts';
import { MacrolanguageMap } from './MacrolanguageMap.ts';
import { createTranslator } from './createTranslator.ts';
import { listMissingTranslations } from './missingTranslations.ts';
import type { LocaleKey, LocaleDataRecord } from './types.ts';
import { warnMissingTranslation } from './utils.ts';

import type { Config } from '~/locale/config.ts';

/**
 * Internal store for each locale’s translator, fallback info, etc.
 */
export interface InternalLocaleData {
    translator: LocaleTranslator;
    fallbackLocales: LocaleKey[];
    config: Config;
}

/**
 * Translates keys to their corresponding localized strings, for multiple
 * locales. The translator will use the provided translations for the current
 * locale, falling back when a translation is missing.
 */
export class MultiLocaleTranslator {
    /**
     * Data for each locale, keyed by locale identifier (e.g. nn).
     */
    #locales: { [key: LocaleKey]: InternalLocaleData };

    /**
     * The base locale to use as an ultimate fallback.
     */
    #baseLocaleKey: LocaleKey;

    /**
     * Creates an instance of MultiLocaleTranslator.
     *
     * @param locales The translations and configuration for each locale.
     * @param baseLocaleKey The base locale to use as a fallback.
     */
    constructor(
        locales: LocaleDataRecord,
        baseLocaleKey: LocaleKey,
    ) {
        const macrolanguageMap = new MacrolanguageMap(locales);

        const getFallbacksForLocale = (localeKey: LocaleKey): LocaleKey[] => {
            const group = macrolanguageMap.getGroup(localeKey);

            if (!group) {
                return [baseLocaleKey];
            }

            return [...group.individualLanguages, baseLocaleKey].filter(
                (fallback) => fallback !== localeKey,
            );
        };

        this.#locales = Object.fromEntries(
            Object.entries(locales).map(([key, { translations, config }]) => [
                key,
                {
                    translator: createTranslator(translations, config),
                    fallbackLocales: getFallbacksForLocale(key),
                    config,
                },
            ]),
        );

        this.#baseLocaleKey = baseLocaleKey;
    }

    /**
     * Translates a given key for the current locale and applies parameters.
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @param localeKey The locale to translate for.
     * @returns The translated string or array of strings.
     */
    translate(
        key: string,
        params: Record<string, string | number> = {},
        warn: boolean = false,
        localeKey: LocaleKey,
    ): string | string[] {
        const locale = this.#locales[localeKey];

        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return '';
        }

        if (locale.translator.has(key)) {
            return locale.translator.translate(key, params);
        }

        if (warn) {
            warnMissingTranslation(key);
        }

        for (const fallbackLocaleKey of locale.fallbackLocales) {
            const fallbackLocale = this.#locales[fallbackLocaleKey];
            if (fallbackLocale?.translator.has(key)) {
                return fallbackLocale.translator.translate(key, params);
            }
        }

        return '';
    }

    /**
     * Translates the first translation string found for the given key and
     * locale, applying parameters.
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @param localeKey The locale to translate for.
     * @returns The translated string.
     */
    translateFirst(
        key: string,
        params: Record<string, string | number> = {},
        warn: boolean = false,
        localeKey: LocaleKey,
    ): string {
        const translation = this.translate(key, params, warn, localeKey);
        return Array.isArray(translation) ? translation[0] : translation;
    }

    /**
     * Translates all matching translation strings for the given key and locale,
     * applying parameters.
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @param localeKey The locale to translate for.
     * @returns The translated strings.
     */
    translateAll(
        key: string,
        params: Record<string, string | number> = {},
        warn: boolean = false,
        localeKey: LocaleKey,
    ): string[] {
        const translation = this.translate(key, params, warn, localeKey);
        return Array.isArray(translation) ? translation : [translation];
    }

    /**
     * Translates the given translation string, applying parameters.
     *
     * @param str The translation string to apply parameters to.
     * @param localeKey The locale to translate for.
     * @param params Parameters to replace placeholders in the translation.
     * @returns The translated string.
     */
    translateString(
        str: string,
        localeKey: LocaleKey,
        params: Record<string, string | number> = {},
    ): string {
        const locale = this.#locales[localeKey];

        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return '';
        }

        return locale.translator.translateString(str, params);
    }

    /**
     * Checks if a translation exists for a given key in the current locale.
     *
     * @param key The key to check.
     * @param localeKey The locale to check.
     * @returns `true` if the translation exists, otherwise `false`.
     */
    has(key: string, localeKey: LocaleKey): boolean {
        const locale = this.#locales[localeKey];

        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return false;
        }

        return locale.translator.has(key);
    }

    /**
     * Checks if a fallback translation exists for a given key in the current
     * locale.
     */
    hasFallback(key: string, localeKey: LocaleKey): boolean {
        const locale = this.#locales[localeKey];
        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return false;
        }

        for (const fallbackLocaleKey of locale.fallbackLocales) {
            const fallbackLocale = this.#locales[fallbackLocaleKey];
            if (fallbackLocale?.translator.has(key)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Return the raw translation string for a given key.
     *
     * @param key The key to retrieve.
     * @param localeKey The locale to check.
     * @param warn Whether to log a warning if the key is missing.
     * @returns The translation value.
     */
    get(
        key: string,
        localeKey: LocaleKey,
        warn: boolean = false,
    ): string | string[] {
        const locale = this.#locales[localeKey];

        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return '';
        }

        if (locale.translator.has(key)) {
            return locale.translator.get(key, warn);
        }

        if (warn) {
            warnMissingTranslation(key);
        }

        for (const fallbackLocaleKey of locale.fallbackLocales) {
            const fallbackLocale = this.#locales[fallbackLocaleKey];
            if (fallbackLocale?.translator.has(key)) {
                return fallbackLocale.translator.get(key, warn);
            }
        }

        return '';
    }

    /**
     * Return the first raw translation string for a given key.
     *
     * @param key The key to retrieve.
     * @param localeKey The locale to check.
     * @param warn Whether to log a warning if the key is missing.
     * @returns The translation value.
     */
    getFirst(
        key: string,
        localeKey: LocaleKey,
        warn = false,
    ): string {
        const translation = this.get(key, localeKey, warn);
        return Array.isArray(translation) ? translation[0] : translation;
    }

    /**
     * Retrieves all matching raw translation strings for a given key as an
     * array of strings.
     *
     * @param key The key to retrieve.
     * @param localeKey The locale to check.
     * @param warn Whether to log a warning if the key is missing.
     * @returns The translation value.
     */
    getAll(
        key: string,
        localeKey: LocaleKey,
        warn = false,
    ): string[] {
        const locale = this.#locales[localeKey];
        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            return [];
        }

        const translation = locale.translator.get(key, warn);
        return Array.isArray(translation) ? translation : [translation];
    }

    /**
     * Lists all missing translations compared to the base translations.
     *
     * @param localeKey The locale to check.
     * @returns An array of missing translation keys.
     */
    listMissingTranslations(localeKey: LocaleKey): string[] {
        const locale = this.#locales[localeKey];
        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            console.error(`Unknown locale: ${localeKey}`);
            return [];
        }

        const baseLocale = this.#locales[this.#baseLocaleKey];
        if (!baseLocale) {
            Sentry.captureMessage(`Unknown base locale: ${this.#baseLocaleKey}`, 'warning');
            console.error(`Unknown base locale: ${this.#baseLocaleKey}`);
            return [];
        }

        return listMissingTranslations(
            locale.translator.keys(),
            baseLocale.translator.keys(),
            locale.config,
        );
    }

    /**
     * Iterates over keys in the translation table.
     *
     * @param localeKey The locale to iterate over.
     * @param prefix An optional prefix to filter keys by.
     * @param childrenOnly Whether to only return direct children of the prefix,
     * or only top-level keys if no prefix is provided.
     */
    keys(
        localeKey: LocaleKey,
        prefix?: string,
        childrenOnly?: boolean,
    ): IterableIterator<string> {
        const locale = this.#locales[localeKey];
        if (!locale) {
            Sentry.captureMessage(`Unknown locale: ${localeKey}`, 'warning');
            // Return empty iterator
            return [].values();
        }

        return locale.translator.keys(prefix, childrenOnly);
    }

    /**
     * Get a single-locale translator for a given locale.
     *
     * @param localeKey The locale to get a translator for.
     * @returns A translator scoped to the given locale.
     */
    forLocale(localeKey: LocaleKey): LocaleScopedTranslator {
        return {
            localeKey,
            multiLocaleTranslator: this,
            translate: (key, params, warn) => this.translate(key, params, warn, localeKey),
            translateFirst: (key, params, warn) => this.translateFirst(key, params, warn, localeKey),
            translateAll: (key, params, warn) => this.translateAll(key, params, warn, localeKey),
            translateString: (str, params) => this.translateString(str, localeKey, params),
            has: (key) => this.has(key, localeKey),
            hasFallback: (key) => this.hasFallback(key, localeKey),
            get: (key, warn) => this.get(key, localeKey, warn),
            getFirst: (key, warn) => this.getFirst(key, localeKey, warn),
            getAll: (key, warn) => this.getAll(key, localeKey, warn),
            keys: (prefix, childrenOnly) => this.keys(localeKey, prefix, childrenOnly),
            listMissingTranslations: () => this.listMissingTranslations(localeKey),
        };
    }
}
