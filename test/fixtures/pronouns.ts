import { Pronoun } from '#shared/pronouns/pronoun.ts';
import type { ConfigWithEnabled } from '~~/locale/config.ts';

const he = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'canonical',
    'he',
    'Normative “he/him”',
    true,
    {
        pronoun_subject: [{ spelling: 'he' }],
        pronoun_object: [{ spelling: 'him' }],
        possessive_determiner: [{ spelling: 'his' }],
        possessive_pronoun: [{ spelling: 'his' }],
        reflexive: [{ spelling: 'himself' }],
    },
    false,
    false,
    ['he/him'],
    '',
);

const she = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'canonical',
    'she',
    'Normative “she/her”',
    true,
    {
        pronoun_subject: [{ spelling: 'she' }],
        pronoun_object: [{ spelling: 'her' }],
        possessive_determiner: [{ spelling: 'her' }],
        possessive_pronoun: [{ spelling: 'hers' }],
        reflexive: [{ spelling: 'herself' }],
    },
    false,
    false,
    ['she/her'],
    '',
);

const they = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'canonical',
    'they',
    'Singular “they”',
    true,
    {
        pronoun_subject: [{ spelling: 'they' }],
        pronoun_object: [{ spelling: 'them' }],
        possessive_determiner: [{ spelling: 'their' }],
        possessive_pronoun: [{ spelling: 'theirs' }],
        reflexive: [{ spelling: 'themselves' }],
    },
    true,
    true,
    ['they/them'],
    '',
    null,
    'reflexive',
);

export default {
    he,
    she,
    they,
};

const aer = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerself', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);
const aerPlural = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerselves', pronunciation: false }],
    },
    true,
    false,
    [],
    '__generator__',
);
const aerPluralHonorific = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerselves', pronunciation: false }],
    },
    false,
    true,
    [],
    '__generator__',
);
const aerWithDescription = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    'Neopronoun “ae” / “æ”',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerself', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);
const aerPluralWithDescription = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    'Neopronoun “ae” / “æ”',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerselves', pronunciation: false }],
    },
    true,
    false,
    [],
    '__generator__',
);
const aerWithEmptyPossessivePronoun = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: '', pronunciation: false }],
        reflexive: [{ spelling: 'aerself', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);
const aerWithEmptyReflexive = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: '', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);
const aerWithUnsetPossessivePronoun = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [],
        reflexive: [{ spelling: 'aerself', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);
const aerWithInterchangeableReflexive = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    'ae/aer',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 'ae', pronunciation: false }],
        pronoun_object: [{ spelling: 'aer', pronunciation: false }],
        possessive_determiner: [{ spelling: 'aer', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'aers', pronunciation: false }],
        reflexive: [{ spelling: 'aerself', pronunciation: false }, { spelling: 'aerselves', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);

const sSlashHe = (config: ConfigWithEnabled<'pronouns'>): Pronoun => new Pronoun(
    config,
    'custom',
    's/he/hir',
    '',
    false,
    {
        pronoun_subject: [{ spelling: 's/he', pronunciation: false }],
        pronoun_object: [{ spelling: 'hir', pronunciation: false }],
        possessive_determiner: [{ spelling: 'hir', pronunciation: false }],
        possessive_pronoun: [{ spelling: 'hirs', pronunciation: false }],
        reflexive: [{ spelling: 'hirself', pronunciation: false }],
    },
    false,
    false,
    [],
    '__generator__',
);

export const generated = {
    aer,
    aerPlural,
    aerPluralHonorific,
    aerWithDescription,
    aerPluralWithDescription,
    aerWithEmptyPossessivePronoun,
    aerWithEmptyReflexive,
    aerWithUnsetPossessivePronoun,
    aerWithInterchangeableReflexive,
    sSlashHe,
};
