import { AbstractBaseTranslator } from './AbstractBaseTranslator.ts';

/**
 * Legacy translator for simple string translations.
 */
export class LegacyTranslator extends AbstractBaseTranslator<string> {
    protected compileValue(value: string): string {
        // There is no real compile step; just store as-is.
        return value;
    }

    protected isCompiled(value: unknown): value is string {
        return typeof value === 'string';
    }

    protected formatSingleValue(
        compiled: string,
        params: Record<string, string | number>,
    ): string {
        return this.#replacePlaceholders(compiled, params);
    }

    protected formatString(
        str: string,
        params: Record<string, string | number>,
    ): string {
        return this.#replacePlaceholders(str, params);
    }

    protected extractRaw(compiled: string): string {
        // The "raw" is the same as the compiled in this trivial case.
        return compiled;
    }

    /**
     * Helper for substituting placeholders in a single legacy string.
     */
    #replacePlaceholders(
        original: string,
        params: Record<string, string | number>,
    ): string {
        return Object.entries(params).reduce((acc, [key, val]) => {
            return acc.replaceAll(`%${key}%`, String(val));
        }, original);
    }
}
