import { describe, expect, test } from '@jest/globals';

import allLocales from '../../locale/locales.ts';
import { loadTsv } from '../../src/tsv.js';
import { Example } from '../../src/classes.ts';
import type { ExpectationResult } from 'expect';

const __dirname = new URL('.', import.meta.url).pathname;

function toHaveValidMorphemes(actual: string, morphemes: string[]): ExpectationResult {
    const containedMorphemes = Example.parse(actual).filter((part) => part.variable)
        .map((part) => part.str.replace(/^'/, ''));
    const unknownMorphemes = containedMorphemes.filter((morpheme) => !morphemes.includes(morpheme));
    if (unknownMorphemes.length > 0) {
        return {
            message: () => `expected example '${actual}' to have valid morphemes,` +
                ` but these are unknown:\n${unknownMorphemes.join(', ')}`,
            pass: false,
        };
    } else {
        return {
            message: () => 'expected example to have invalid morphemes',
            pass: true,
        };
    }
}

declare module 'expect' {
    interface Matchers<R> {
        toHaveValidMorphemes(morphemes: string[]): R;
    }
}

expect.extend({ toHaveValidMorphemes });

describe.each(allLocales)('data files of $code', ({ code }) => {
    test('pronouns/pronouns.tsv match schema', async () => {
        const { default: MORPHEMES } = await import(`../../locale/${code}/pronouns/morphemes.js`);
        const pronouns = loadTsv(`${__dirname}/../../locale/${code}/pronouns/pronouns.tsv`);
        if (pronouns.length === 0) {
            return;
        }
        const required = [
            'key',
            'description',
            'normative',
            'plural',
            'pluralHonorific',
            'pronounceable',
            ...MORPHEMES,
        ];
        const optional = ['history', 'thirdForm', 'smallForm', 'sourcesInfo', 'hidden'];
        const actual = Object.keys(pronouns[0]);
        expect(actual).toEqual(expect.arrayContaining(required));
        expect([...required, ...optional]).toEqual(expect.arrayContaining(actual));
    });
    test('pronouns/examples.tsv contain valid morphemes', async () => {
        const { default: MORPHEMES } = await import(`../../locale/${code}/pronouns/morphemes.js`);
        const examples = loadTsv(`${__dirname}/../../locale/${code}/pronouns/examples.tsv`);
        for (const example of examples) {
            expect(example.singular).toHaveValidMorphemes(MORPHEMES);
            if (example.plural) {
                expect(example.plural).toHaveValidMorphemes(MORPHEMES);
            }
        }
    });
});
