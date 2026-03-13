import { describe, expect, test } from 'vitest';

import { normaliseKey } from '#shared/buildPronoun.ts';
import type { PronounData } from '~~/locale/data.ts';
import { loadTsv } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';

const localesWithPronouns = localesWithConfig.filter(({ config }) => config.pronouns.enabled);

describe.each(localesWithPronouns)('$code', async ({ code, config }) => {
    const pronounsRaw = await loadTsv<PronounData<string>>(`locale/${code}/pronouns/pronouns.tsv`);

    test('matches schema', async () => {
        const required = [
            'key',
            'description',
            'normative',
            'plural',
            'pluralHonorific',
            'pronounceable',
            ...config.pronouns.morphemes ?? [],
        ];
        const optional = ['history', 'thirdForm', 'smallForm', 'sourcesInfo', 'hidden'];
        const actual = Object.keys(pronounsRaw[0]);
        expect(actual).toEqual(expect.arrayContaining(required));
        expect([...required, ...optional]).toEqual(expect.arrayContaining(actual));
    });
    test('has unique keys', () => {
        const keys = new Set();
        for (const pronoun of pronounsRaw) {
            const pronounKeys = pronoun.key
                .replace(/،/g, ',')
                .split(',')
                .map((key) => normaliseKey(key));
            for (const key of pronounKeys) {
                expect(keys).not.toContain(key);
                keys.add(key);
            }
        }
    });
    test('contains valid MessageFormat 2 syntax', () => {
        for (const pronoun of pronounsRaw) {
            if (pronoun.history) {
                expect(pronoun.history).toBeValidMessageFormat2Syntax(`${pronoun.key}.history`);
            }
        }
    });
});
