import { KeyPathIndex } from '../KeyPathIndex.ts';

import type { LocaleTranslator } from './LocaleTranslator.ts';
import { warnMissingTranslation } from './utils.ts';

import type { Translations } from '~/locale/translations.ts';

/**
 * An abstract class implementing common logic, leaving the single-value
 * compile/format logic to child classes.
 */
export abstract class AbstractBaseTranslator<TCompiled> implements LocaleTranslator {
    protected readonly translations: KeyPathIndex<TCompiled>;

    constructor(translations: Translations) {
        this.translations = KeyPathIndex.fromObject<string, TCompiled>(
            translations,
            (rawValue) => this.compileValue(rawValue),
        );
    }

    /** Child classes: compile one raw string into TCompiled. */
    protected abstract compileValue(value: string): TCompiled;

    /** Child classes: detect if an unknown is a single TCompiled. */
    protected abstract isCompiled(value: unknown): value is TCompiled;

    /** Child classes: format a single TCompiled with parameters, returning a single string. */
    protected abstract formatSingleValue(
        compiled: TCompiled,
        params: Record<string, string | number>,
    ): string;

    /** Child classes: format an arbitrary string (no key lookup) with parameters. */
    protected abstract formatString(
        str: string,
        params: Record<string, string | number>,
    ): string;

    /**
     * Child classes: if TCompiled needs to store the raw string inside, return
     * that here. Called for a single TCompiled, returning the raw string.
     */
    protected abstract extractRaw(compiled: TCompiled): string;

    /**
     * Checks if a translation exists for a given key.
     */
    has(key: string): boolean {
        return this.translations.has(key);
    }

    /**
     * Iterates over keys in the translation table.
     */
    keys(prefix?: string, childrenOnly?: boolean): IterableIterator<string> {
        return this.translations.keys(prefix, childrenOnly);
    }

    getFirst(key: string, warn = false): string {
        return this.#internalGet(key, warn, 'first');
    }

    getAll(key: string, warn = false): string[] {
        return this.#internalGet(key, warn, 'all');
    }

    get(key: string, warn = false): string | string[] {
        return this.#internalGet(key, warn, 'default');
    }

    /**
     * Internal helper for "get" methods. Retrieves the raw compiled
     * value, warns if missing, then returns single/array based on mode.
     */
    #internalGet(
        key: string,
        warn: boolean,
        mode: 'first',
    ): string;
    #internalGet(
        key: string,
        warn: boolean,
        mode: 'all',
    ): string[];
    #internalGet(
        key: string,
        warn: boolean,
        mode: 'default',
    ): string | string[];
    #internalGet(
        key: string,
        warn: boolean,
        mode: 'first' | 'all' | 'default',
    ): string | string[] {
        const compiledValue = this.translations.get(key);

        if (Array.isArray(compiledValue)) {
            // Multiple translation strings at same key
            if (mode === 'first') {
                if (compiledValue.length === 0 || !this.isCompiled(compiledValue[0])) {
                    return '';
                }
                // Convert compiled value back to raw string
                return this.extractRaw(compiledValue[0]) ?? '';
            }

            return compiledValue.reduce<string[]>((acc, c) => {
                if (this.isCompiled(c)) {
                    acc.push(this.extractRaw(c));
                }
                return acc;
            }, []);
        } else if (this.isCompiled(compiledValue)) {
            // Single translation string
            const raw = this.extractRaw(compiledValue);

            return mode === 'all' ? [raw] : raw;
        } else {
            // Missing translation entirely
            if (warn) {
                warnMissingTranslation(key);
            }
            return mode === 'all' ? [] : '';
        }
    }

    translateFirst(
        key: string,
        params: Record<string, string | number> = {},
        warn = false,
    ): string {
        return this.#internalTranslate(key, params, warn, 'first');
    }

    translateAll(
        key: string,
        params: Record<string, string | number> = {},
        warn = false,
    ): string[] {
        return this.#internalTranslate(key, params, warn, 'all');
    }

    translate(
        key: string,
        params: Record<string, string | number> = {},
        warn = false,
    ): string | string[] {
        return this.#internalTranslate(key, params, warn, 'default');
    }

    /**
     * Internal helper for "translate" methods. Retrieves compiledValue,
     * formats, warns if needed, then returns single/array based on mode.
     */
    #internalTranslate(
        key: string,
        params: Record<string, string | number>,
        warn: boolean,
        mode: 'first',
    ): string;
    #internalTranslate(
        key: string,
        params: Record<string, string | number>,
        warn: boolean,
        mode: 'all',
    ): string[];
    #internalTranslate(
        key: string,
        params: Record<string, string | number>,
        warn: boolean,
        mode: 'default',
    ): string | string[];
    #internalTranslate(
        key: string,
        params: Record<string, string | number>,
        warn: boolean,
        mode: 'first' | 'all' | 'default',
    ): string | string[] {
        const compiledValue = this.translations.get(key);

        if (Array.isArray(compiledValue)) {
            // Multiple translation strings at same key
            if (mode === 'first') {
                if (compiledValue.length === 0 || !this.isCompiled(compiledValue[0])) {
                    return '';
                }
                // Format the first compiled value
                return this.formatSingleValue(compiledValue[0], params) ?? '';
            }

            return compiledValue.reduce<string[]>((acc, c) => {
                if (this.isCompiled(c)) {
                    acc.push(this.formatSingleValue(c, params));
                }
                return acc;
            }, []);
        } else if (this.isCompiled(compiledValue)) {
            // Single translation string
            const formatted = this.formatSingleValue(compiledValue, params);

            return mode === 'all' ? [formatted] : formatted;
        } else {
            // Missing translation entirely
            if (warn) {
                warnMissingTranslation(key);
            }
            return mode === 'all' ? [] : '';
        }
    }

    translateString(
        str: string,
        params: Record<string, string | number> = {},
    ): string {
        return this.formatString(str, params);
    }
}
