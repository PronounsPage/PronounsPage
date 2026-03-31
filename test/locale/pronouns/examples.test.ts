import { describe, expect, test } from 'vitest';

import type { Config } from '~~/locale/config.ts';
import type { PronounExamplesData } from '~~/locale/data.ts';
import locales from '~~/locale/locales.ts';
import { loadSuml, loadTsv } from '~~/server/loader.ts';

describe.each(locales)('$code', async ({ code }) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);

    const examples = await loadTsv<PronounExamplesData>(`locale/${code}/pronouns/examples.tsv`);

    test('matches schema', () => {
        if (examples.length === 0) {
            return;
        }
        const required = [
            'singular',
        ];
        if (config.pronouns.plurals) {
            required.push('plural');
        }
        if (config.pronouns.honorifics) {
            required.push('isHonorific');
        }
        const actual = Object.keys(examples[0]);
        expect(actual).toEqual(required);
    });
    test('contains valid morphemes', async () => {
        for (const example of examples) {
            expect(example.singular).toHaveValidMorphemes(config.pronouns.morphemes ?? []);
            if (example.plural) {
                expect(example.plural).toHaveValidMorphemes(config.pronouns.morphemes ?? []);
            }
        }
    });
    test('contains plural examples when language has plurals', () => {
        const hasExamplesWithPlurals = examples.some((example) => {
            return example.plural && example.plural !== example.singular;
        });
        expect(hasExamplesWithPlurals).toBe(!!config.pronouns.plurals);
    });
    test('contains honorific examples when language has honorifics', () => {
        const hasExamplesWithHonorifics = examples.some((example) => example.isHonorific);
        expect(hasExamplesWithHonorifics).toBe(!!config.pronouns.honorifics);
    });
});
