export const getBaseMorpheme = (morpheme: string): string => {
    return morpheme.replace(/^'/, '');
};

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

export type MorphemeValues = Record<string, MorphemeValue | undefined>;

export const normaliseMorphemeValues = (values: Record<string, MorphemeValue | string | undefined>): MorphemeValues => {
    return Object.fromEntries(Object.entries(values)
        .map(([morpheme, value]) => [morpheme, value !== undefined ? toMorphemeValue(value) : undefined]));
};
