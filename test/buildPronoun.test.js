import { jest } from '@jest/globals';

// workaround to be independent of the current selected locale
jest.unstable_mockModule('../data/pronouns/morphemes.js', () => {
    return {
        default: ['pronoun_subject', 'pronoun_object', 'possessive_determiner', 'possessive_pronoun', 'reflexive'],
    };
});

const { Pronoun } = await import('../src/classes.js');
const { buildPronoun } = await import('../src/buildPronoun.js');

const pronouns = {
    they: new Pronoun(
        'they',
        'Singular “they”',
        true,
        {
            pronoun_subject: 'they',
            pronoun_object: 'them',
            possessive_determiner: 'their',
            possessive_pronoun: 'theirs',
            reflexive: 'themselves',
        },
        [true],
        [true],
        ['they/them'],
        '',
        true,
        '',
        'themselves',
        '',
    ),
};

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
    actual.toBe(pronouns['they']);
});

test('finds pronouns by alias', () => {
    const actual = expect(buildPronoun(pronouns, 'they/them'));
    actual.toBeDefined();
    actual.toBe(pronouns['they']);
});
