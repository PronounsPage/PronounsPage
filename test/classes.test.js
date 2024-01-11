import { describe, expect, test } from '@jest/globals';

import { MergedPronounGroup, PronounGroup, PronounLibrary } from '../src/classes.js';
import { mockTranslations } from './fixtures/translations.js';

const translations = {
    pronouns: {
        any: {
            short: 'any',
        },
    },
};
mockTranslations(translations);

const { default: pronouns } = await import('./fixtures/pronouns.js');
const { default: translator } = await import('../src/translator.js');

describe('when merging pronoun groups by key', () => {
    test('groups without keys are not assigned a merged group', () => {
        const groups = [
            new PronounGroup('Normative-ish forms', ['they']),
        ];
        const library = new PronounLibrary(groups, pronouns);
        expect(library.byKey()).toEqual({});
    });

    test('groups with different keys are assigned different merged groups', () => {
        const groups = [
            new PronounGroup('Binary forms', ['he', 'she'], null, 'normative'),
            new PronounGroup('Normative-ish forms', ['they'], null, 'normative-ish'),
        ];
        const library = new PronounLibrary(groups, pronouns);
        expect(library.byKey()).toEqual(
            {
                'normative': new MergedPronounGroup('normative', [
                    {
                        group: groups[0],
                        groupPronouns: { he: pronouns.he, she: pronouns.she },
                    },
                ]),
                'normative-ish': new MergedPronounGroup('normative-ish', [
                    {
                        group: groups[1],
                        groupPronouns: { they: pronouns.they },
                    },
                ]),
            },
        );
    });

    test('groups with same key are assigned same merged group', () => {
        const groups = [
            new PronounGroup('Binary forms', ['he', 'she'], null, 'normative-ish'),
            new PronounGroup('Normative-ish forms', ['they'], null, 'normative-ish'),
        ];
        const library = new PronounLibrary(groups, pronouns);
        expect(library.byKey()).toEqual(
            {
                'normative-ish': new MergedPronounGroup('normative-ish', [
                    {
                        group: groups[0],
                        groupPronouns: { he: pronouns.he, she: pronouns.she },
                    },
                    {
                        group: groups[1],
                        groupPronouns: { they: pronouns.they },
                    },
                ]),
            },
        );
    });
});

describe('when displaying merged groups', () => {
    test('and no group specific translation is available, the key is used', () => {
        const group = new PronounGroup('Binary forms', ['he', 'she'], null, 'normative-ish');
        const merged = new MergedPronounGroup('normative', [
            {
                group,
                groupPronouns: { he: pronouns.he, she: pronouns.she },
            },
        ]);
        expect(merged.short(translator)).toBe('any normative');
    });

    test('and a group specific translation is available, the translation is used', () => {
        translations.pronouns.any.group = {
            'normative': {
                short: 'both binaries',
            },
        };

        const group = new PronounGroup('Binary forms', ['he', 'she'], null, 'normative-ish');
        const merged = new MergedPronounGroup('normative', [
            {
                group,
                groupPronouns: { he: pronouns.he, she: pronouns.she },
            },
        ]);
        expect(merged.short(translator)).toBe('both binaries');
    });
});
