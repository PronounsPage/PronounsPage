export const toMorphemeValue = (value: MorphemeValue | string): MorphemeValue => {
    if (typeof value === 'string') {
        return { spelling: value };
    }
    return value;
};

export interface MorphemeValue {
    /**
     * spelling (grapheme)
     */
    spelling: string;
    /**
     * pronunciation (phoneme), can be:
     * `string` starting with `=`, meaning that it should be pronounced like a word part in the respective language
     * `string`, meaning it should be pronounced according to IPA
     * `undefined` or absent, meaning that it should be pronounced like `spelling` in the respective language
     * `false`, meaning it is unpronounceable
     */
    pronunciation?: string | false;
}

/**
 * morpheme values describing how a language construct behaves in different gendered grammar contexts
 * for a given morpheme as a key:
 * - can be a single value when there is only one form (most typical case)
 * - can be multiple values when several forms can be used roughly interchangeably
 * - can be empty when there is no way to express it (a sentence using that morpheme requires rephrasing)
 */
export type MorphemeValues = Record<string, MorphemeValue[]>;

export const normaliseMorphemeValues = (values: Record<string, MorphemeValue | string | undefined>): MorphemeValues => {
    return Object.fromEntries(Object.entries(values)
        .map(([morpheme, value]) => [morpheme, value !== undefined ? [toMorphemeValue(value)] : []]));
};
