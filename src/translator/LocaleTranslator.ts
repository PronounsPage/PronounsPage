/**
 * Translates keys to their corresponding localized strings for a given locale.
 */
export interface LocaleTranslator {
    /**
     * Translates and returns **only the first** string found at the given key.
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @returns The translated string (or empty string if missing).
     */
    translateFirst(
        key: string,
        params?: Record<string, string | number>,
        warn?: boolean
    ): string;

    /**
     * Translates **all strings** found at the given key (if the key maps to multiple strings).
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @returns An array of translated strings (empty array if missing).
     */
    translateAll(
        key: string,
        params?: Record<string, string | number>,
        warn?: boolean
    ): string[];

    /**
     * Translates the string(s) found at the given key, returning
     * a single string if only one is defined or an array if multiple are defined.
     *
     * @param key The key to translate.
     * @param params Parameters to replace placeholders in the translation.
     * @param warn Whether to log a warning if the key is missing.
     * @returns A string or an array of strings, depending on what’s stored at `key` (empty if missing).
     */
    translate(
        key: string,
        params?: Record<string, string | number>,
        warn?: boolean
    ): string | string[];

    /**
     * Translates an arbitrary string (i.e., not pulled from the translation index) by
     * substituting parameters into the given string using the translator's format rules.
     *
     * @param str The string to translate/format.
     * @param params Parameters to replace placeholders in the string.
     * @returns The formatted string.
     */
    translateString(
        str: string,
        params?: Record<string, string | number>
    ): string;

    /**
     * Retrieves **only the first** raw translation string from the given key.
     *
     * @param key The key to retrieve.
     * @param warn Whether to log a warning if the key is missing.
     * @returns The raw string (or empty string if missing).
     */
    getFirst(
        key: string,
        warn?: boolean
    ): string;

    /**
     * Retrieves **all** raw translation strings from the given key (if the key stores multiple).
     *
     * @param key The key to retrieve.
     * @param warn Whether to log a warning if the key is missing.
     * @returns An array of raw strings (empty array if missing).
     */
    getAll(
        key: string,
        warn?: boolean
    ): string[];

    /**
     * Retrieves either a single raw translation string or an array of them, depending on
     * how many are stored for the key.
     *
     * @param key The key to retrieve.
     * @param warn Whether to log a warning if the key is missing.
     * @returns A string or string[] (empty string/array if missing).
     */
    get(
        key: string,
        warn?: boolean
    ): string | string[];

    /**
     * Checks if a translation exists for a given key.
     *
     * @param key The key to check.
     * @returns `true` if the translation exists, otherwise `false`.
     */
    has(key: string): boolean;

    /**
     * Iterates over keys in the translation table.
     *
     * @param prefix An optional prefix to filter keys by.
     * @param childrenOnly Whether to only return direct children of the prefix,
     * or only top-level keys if no prefix is provided.
     */
    keys(prefix?: string, childrenOnly?: boolean): IterableIterator<string>;
}
