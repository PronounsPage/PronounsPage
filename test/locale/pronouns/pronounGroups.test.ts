import { describe, expect, test } from 'vitest';

import type { PronounData, PronounGroupData } from '~~/locale/data.ts';
import { loadTsv } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';

const localesWithPronouns = localesWithConfig.filter(({ config }) => config.pronouns.enabled);

describe.each(localesWithPronouns)('$code', async ({ code }) => {
    const pronounsRaw = await loadTsv<PronounData<string>>(`locale/${code}/pronouns/pronouns.tsv`);
    const pronounGroupsRaw = await loadTsv<PronounGroupData>(`locale/${code}/pronouns/pronounGroups.tsv`);

    test('matches schema', () => {
        const required = ['name', 'pronouns'];
        const optional = ['key', 'description', 'hidden'];
        const actual = Object.keys(pronounGroupsRaw[0]);
        expect(actual).toEqual(expect.arrayContaining(required));
        expect([...required, ...optional]).toEqual(expect.arrayContaining(actual));
    });
    test('references pronouns by canonical name', () => {
        const knownPronounNames = pronounsRaw.map((pronoun) => {
            return pronoun.key.replace(/،/g, ',').split(',')[0];
        });
        for (const pronounGroup of pronounGroupsRaw) {
            const pronounNames = pronounGroup.pronouns?.replace(/،/g, ',').split(',') ?? [];
            for (const pronounName of pronounNames) {
                expect(knownPronounNames).toContain(pronounName);
            }
        }
    });
});
