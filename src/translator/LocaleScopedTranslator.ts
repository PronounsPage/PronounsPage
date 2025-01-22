import type { LocaleTranslator } from './LocaleTranslator.ts';
import type { MultiLocaleTranslator } from './MultiLocaleTranslator.ts';

export interface LocaleScopedTranslator extends LocaleTranslator {
    /**
     * Gets the locale key this translator is scoped to.
     */
    get localeKey(): string;

    /**
     * Gets the multi-locale translator this translator was created from.
     */
    get multiLocaleTranslator(): MultiLocaleTranslator;

    /**
     * Returns whether or not there exists a fallback translation for the given
     * key.
     *
     * @param key The key to check for a fallback.
     * @returns `true` if a fallback exists, `false` otherwise.
     */
    hasFallback(key: string): boolean;

    /**
     * Lists the missing translation string keys for the locale this translator
     * is scoped to.
     */
    listMissingTranslations(): string[];
}
