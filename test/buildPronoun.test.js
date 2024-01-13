import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { mockTranslations } from './fixtures/translations.js';

mockTranslations({});

// workaround to be independent of the current selected locale
jest.unstable_mockModule('../data/pronouns/morphemes.js', () => {
    return {
        default: ['pronoun_subject', 'pronoun_object', 'possessive_determiner', 'possessive_pronoun', 'reflexive'],
    };
});

const { Pronoun } = await import('../src/classes.js');
const { buildPronoun } = await import('../src/buildPronoun.js');
const { default: pronouns, generated: generatedPronouns } = await import('./fixtures/pronouns.js');

beforeEach(() => {
    global.config.pronouns = {
        plurals: true,
        sentence: {
            prefixes: [],
        },
    };
});

test('finds pronouns by canonical name', () => {
    const actual = expect(buildPronoun(pronouns, 'they'));
    actual.toBeDefined();
    actual.toBe(pronouns.they);
});

test('finds pronouns by alias', () => {
    const actual = expect(buildPronoun(pronouns, 'they/them'));
    actual.toBeDefined();
    actual.toBe(pronouns.they);
});

describe('when configured that emojiself pronouns are available', () => {
    beforeEach(() => {
        global.config.pronouns.emoji = {
            morphemes: {
                pronoun_subject: '#',
                pronoun_object: '#',
                possessive_determiner: '#\'s',
                possessive_pronoun: '#\'s',
                reflexive: '#self',
            },
        };
    });

    test('builds pronouns from emoji', () => {
        const actual = expect(buildPronoun(pronouns, '💙'));
        actual.toBeDefined();
        actual.toEqual(new Pronoun(
            '💙',
            '',
            false,
            {
                pronoun_subject: '💙',
                pronoun_object: '💙',
                possessive_determiner: '💙\'s',
                possessive_pronoun: '💙\'s',
                reflexive: '💙self',
            },
            [false],
            [false],
            [],
            '__generator__',
            false,
        ));
    });
});

describe('when configured that null pronouns are available', () => {
    beforeEach(() => {
        global.config.pronouns.null = {
            morphemes: {
                pronoun_subject: '#',
                pronoun_object: '#',
                possessive_determiner: '#\'s',
                possessive_pronoun: '#\'s',
                reflexive: '#self',
            },
        };
    });

    test('builds pronouns from name', () => {
        const actual = expect(buildPronoun(pronouns, ':S'));
        actual.toBeDefined();
        actual.toEqual(new Pronoun(
            'S',
            '',
            false,
            {
                pronoun_subject: 'S',
                pronoun_object: 'S',
                possessive_determiner: 'S\'s',
                possessive_pronoun: 'S\'s',
                reflexive: 'Sself',
            },
            [false],
            [false],
            [],
            '__generator__',
            false,
        ));
    });
    test('builds nothing if name too long', () => {
        expect(buildPronoun(pronouns, ':Abcdefghijklmnopqrstuvwxyz')).toBeUndefined();
    });

    describe('with conditional placeholders', () => {
        beforeEach(() => {
            global.config.pronouns.null.morphemes.possessive_pronoun = '#/[sxzß]$/i#’|#s';
        });

        test.each(['S', 'Ringelnatz', 'Max', 'X'])('builds morpheme conditionally if name matches', (name) => {
            expect(buildPronoun(pronouns, `:${name}`).morphemes.possessive_pronoun).toBe(`${name}’`);
        });
        test.each(['Sofi', 'Xavier'])('builds morpheme by default if name does not match', (name) => {
            expect(buildPronoun(pronouns, `:${name}`).morphemes.possessive_pronoun).toBe(`${name}s`);
        });
    });
});

describe('when configured that slashes contain all morphemes', () => {
    beforeEach(() => {
        global.config.pronouns.honorifics = true;
        global.config.pronouns.slashes = true;
    });

    test('builds generated pronoun from all morphemes', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerself'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aer);
    });
    test('unescapes morphemes', () => {
        const actual = expect(buildPronoun(pronouns, 's`/he/hir/hir/hirs/hirself'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.sSlashHe);
    });
    test('builds generated pronoun from all required morphemes and plural modifier', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerselves/:plural'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerPlural);
    });
    test('builds generated pronoun from all required morphemes and plural honorific modifier', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerselves/:plural-honorific'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerPluralHonorific);
    });
    test('builds generated pronoun from all required morphemes and description', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerself/:description=Neopronoun “ae” `/ “æ”'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerWithDescription);
    });
    test('builds generated pronoun from all required morphemes and modifiers', () => {
        const actual = expect(buildPronoun(
            pronouns,
            'ae/aer/:description=Neopronoun “ae” `/ “æ”/:plural/aer/aers/aerselves',
        ));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerPluralWithDescription);
    });
    test('builds generated pronoun with some morphemes empty', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/ /aerself'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerWithEmptyPossessivePronoun);
    });
    test('builds generated pronoun with morpheme at end empty', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aers/'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerWithEmptyReflexive);
    });
    test('builds generated pronoun with some morphemes unset', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/~/aerself'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerWithUnsetPossessivePronoun);
    });
    test('builds nothing if morphemes are missing', () => {
        expect(buildPronoun(pronouns, 'ae/aer/aer/aerself')).toBeUndefined();
    });
    test('builds nothing if too many morphemes are given', () => {
        expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerself/aer')).toBeUndefined();
    });
    test('builds nothing if description too long', () => {
        expect(buildPronoun(
            pronouns,
            'ae/aer/aer/aers/aerself/:description=Neopronoun “ae” `/ “æ” which is my favorite so you should use it too',
        )).toBeNull();
    });
});
describe('when configured that slashes contain some morphemes', () => {
    beforeEach(() => {
        global.config.pronouns.slashes = ['pronoun_subject', 'pronoun_object', 'possessive_determiner', 'reflexive'];
    });

    test('builds generated pronoun from all required morphemes', () => {
        const actual = expect(buildPronoun(pronouns, 'ae/aer/aer/aerself'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aerWithUnsetPossessivePronoun);
    });
    test('builds nothing if morphemes are missing', () => {
        expect(buildPronoun(pronouns, 'ae/aer/aer')).toBeUndefined();
    });
    test('builds nothing if too many morphemes are given', () => {
        expect(buildPronoun(pronouns, 'ae/aer/aer/aers/aerself')).toBeUndefined();
    });
});
describe('when configured that slashes cannot contain morphemes', () => {
    beforeEach(() => {
        global.config.pronouns.slashes = false;
    });

    const pathBase = 'ae/aer/aer/aers/aerself/aer';

    test.each([3, 4, 5, 6])('builds nothing if %d morphemes are given', (count) => {
        const path = pathBase.split('/').slice(0, count)
            .join('/');
        expect(buildPronoun(pronouns, path.slice(0, count))).toBeUndefined();
    });
});

describe('building generated pronouns from commas', () => {
    test('succeeds with all parts present', () => {
        const actual = expect(buildPronoun(pronouns, 'ae,aer,aer,aers,aerself,0,'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aer);
    });
    test('succeeds with description missing present', () => {
        const actual = expect(buildPronoun(pronouns, 'ae,aer,aer,aers,aerself,0'));
        actual.toBeDefined();
        actual.toEqual(generatedPronouns.aer);
    });
    test('succeeds with base pronoun and some custom morphemes', () => {
        const actual = expect(buildPronoun(pronouns, 'they,!2,aers,!2,'));
        actual.toBeDefined();
        actual.toEqual(new Pronoun(
            'they/them',
            '',
            false,
            {
                pronoun_subject: 'they',
                pronoun_object: 'them',
                possessive_determiner: 'their',
                possessive_pronoun: 'aers',
                reflexive: 'themselves',
            },
            [true],
            [false],
            [],
            '__generator__',
            false,
        ));
    });
    test('fails when too few parts are given', () => {
        expect(buildPronoun(pronouns, 'ae,aer,aer,aers,aerself')).toBeUndefined();
    });
    test('fails when many few parts are given', () => {
        expect(buildPronoun(pronouns, 'ae,aer,aer,aers,aerself,aersing,0,')).toBeUndefined();
    });
    test('fails when base pronoun is unknown', () => {
        expect(buildPronoun(pronouns, 's/he,!2,aers,!2,')).toBeUndefined();
    });
});

describe('builds interchangable pronouns from ampersand', () => {
    test('two interchangable pronouns', () => {
        const actual = expect(buildPronoun(pronouns, 'he&she'));
        actual.toBeDefined();
        actual.toEqual(new Pronoun(
            'he&she',
            ['Normative “he/him”', 'Normative “she/her”'],
            true,
            {
                pronoun_subject: 'he&she',
                pronoun_object: 'him&her',
                possessive_determiner: 'his&her',
                possessive_pronoun: 'his&hers',
                reflexive: 'himself&herself',
            },
            [false, false],
            [false, false],
            [],
            '',
            false,
        ));
    });
    test('three interchangable pronouns', () => {
        const actual = expect(buildPronoun(pronouns, 'he&she&they'));
        actual.toBeDefined();
        actual.toEqual(new Pronoun(
            'he&she&they',
            ['Normative “he/him”', 'Normative “she/her”', 'Singular “they”'],
            true,
            {
                pronoun_subject: 'he&she&they',
                pronoun_object: 'him&her&them',
                possessive_determiner: 'his&her&their',
                possessive_pronoun: 'his&hers&theirs',
                reflexive: 'himself&herself&themselves',
            },
            [false, false, true],
            [false, false, true],
            [],
            '',
            false,
        ));
    });
});
