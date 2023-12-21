import { describe, expect, test } from '@jest/globals';

import { PronounGroup, PronounLibrary } from '../src/classes.js';

import pronouns from './fixtures/pronouns.js';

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
                'normative': [
                    {
                        group: groups[0],
                        groupPronouns: { he: pronouns.he, she: pronouns.she },
                    },
                ],
                'normative-ish': [
                    {
                        group: groups[1],
                        groupPronouns: { they: pronouns.they },
                    },
                ],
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
                'normative-ish': [
                    {
                        group: groups[0],
                        groupPronouns: { he: pronouns.he, she: pronouns.she },
                    },
                    {
                        group: groups[1],
                        groupPronouns: { they: pronouns.they },
                    },
                ],
            },
        );
    });
});
