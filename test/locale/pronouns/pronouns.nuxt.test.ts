import { describe, expect, test, vi } from 'vitest';

import { normaliseKey } from '#shared/pronouns/buildPronoun.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import type { PronounData } from '~~/locale/data.ts';
import { loadSuml, loadTsv } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';
import { testValidMessageFormat2 } from '~~/test/locale/mf2.ts';

vi.mock('~/src/data.ts');
vi.mocked(loadConfig).mockImplementation(async () => await loadSuml<Config>('locale/_base/config.suml'));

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
    await testValidMessageFormat2(pronounsRaw, ['history', 'description'], code);
});
