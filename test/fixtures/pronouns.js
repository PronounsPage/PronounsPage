import { Pronoun } from '../../src/classes.js';

const he = new Pronoun(
    'he',
    'Normative “he/him”',
    true,
    {
        pronoun_subject: 'he',
        pronoun_object: 'him',
        possessive_determiner: 'his',
        possessive_pronoun: 'his',
        reflexive: 'himself',
    },
    [false],
    [false],
    ['he/him'],
    '',
    true,
    '',
    '',
    '',
);

const she = new Pronoun(
    'she',
    'Normative “she/her”',
    true,
    {
        pronoun_subject: 'she',
        pronoun_object: 'her',
        possessive_determiner: 'her',
        possessive_pronoun: 'hers',
        reflexive: 'herself',
    },
    [false],
    [false],
    ['she/her'],
    '',
    true,
    '',
    '',
    '',
);

const they = new Pronoun(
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
);

export default {
    he,
    she,
    they,
};
