import { describe, expect, test } from 'vitest';

import { availableGenders, gendersWithNumerus } from '#shared/nouns.ts';
import type { NounTemplatesData } from '~~/locale/data.ts';
import { loadTsv } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';

const localesWithNounTemplates = localesWithConfig.filter(({ config }) => config.nouns.templates?.enabled);

describe.each(localesWithNounTemplates)('$code', async ({ code, config }) => {
    const nounTemplates = await loadTsv<NounTemplatesData>(`locale/${code}/nouns/nounTemplates.tsv`);

    test('contains templates', () => {
        expect(nounTemplates.length).toBeGreaterThan(0);
    });
    test('matches schema', () => {
        const required = [...availableGenders(config),
            ...availableGenders(config).map((gender) => `${gender}Pl`)];
        const actual = Object.keys(nounTemplates[0]);
        expect(actual).toEqual(required);
    });
    test('has exactly one hyphen as placeholder for root', () => {
        for (const template of nounTemplates) {
            for (const genderWithNumerus of gendersWithNumerus) {
                const actual = template[genderWithNumerus];
                if (typeof actual === 'string') {
                    expect(actual).toMatch(/^(?:[^-]*-[^-]*(?:\/|$))+/);
                }
            }
        }
    });
});
