import type { Example } from '#shared/language/examples.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';
import type { Pronoun, PronounOrInterchangeablePronoun, InterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import type { Translator } from '#shared/translations/translator.ts';

export interface PublicPronoun {
    name: string;
    canonicalName: Pronoun['canonicalName'];
    description: Pronoun['description'] | Pronoun['description'][];
    normative: Pronoun['normative'];
    nullPronoun: boolean;
    morphemes: Record<string, string | null | undefined>;
    pronunciations: Record<string, string | null | undefined>;
    plural: Pronoun['plural'][];
    pluralHonorific: Pronoun['pluralHonorific'][];
    aliases: Pronoun['aliases'];
    history: Pronoun['history'];
    pronounceable: boolean;
    thirdForm: Pronoun['thirdForm'];
    smallForm: Pronoun['smallForm'];
    sourcesInfo: Pronoun['sourcesInfo'];
    examples: string[];
}

const convertMorphemesForPronoun = (pronoun: Pronoun, property: 'spelling' | 'pronunciation') => {
    return Object.fromEntries(Object.entries(pronoun.morphemes)
        .map(([morpheme, values]) => {
            return [morpheme, convertMorphemeValues(values, property)];
        }));
};

const convertMorphemesForInterchangeablePronoun = (pronoun: InterchangeablePronoun, property: 'spelling' | 'pronunciation') => {
    return Object.fromEntries(pronoun.memberPronouns[0].config.pronouns.morphemes.map((morpheme) => {
        const memberValues = pronoun.memberPronouns
            .map((memberPronoun) => convertMorphemeValues(memberPronoun.morphemes[morpheme], property))
            .filter((memberValue) => typeof memberValue === 'string');
        if (memberValues.length === 0) {
            return [morpheme, undefined];
        }
        return [morpheme, memberValues.join('&')];
    }));
};

const convertMorphemeValues = (values: MorphemeValue[], property: 'spelling' | 'pronunciation') => {
    if (values.length === 0) {
        return null;
    }
    const stringValues = values
        .map((value) => value[property])
        .filter((value) => typeof value === 'string');
    if (stringValues.length === 0) {
        return undefined;
    }
    return stringValues.join('&');
};

const hasPronounceableMorphemes = (pronoun: Pronoun) => {
    return Object.values(pronoun.morphemes).some((values) => {
        return values.some((value) => value.pronunciation !== false);
    });
};

export const addExamples = (pronoun: PronounOrInterchangeablePronoun, examples: Example[]): string[] => {
    return examples.map((example) => example.toSpellingString(pronoun.toExampleValues()));
};

export const makePublicPronoun = (pronoun: PronounOrInterchangeablePronoun, examples: Example[], translator: Translator): PublicPronoun => {
    if (pronoun.kind === 'interchangeable') {
        return {
            name: pronoun.name(` ${translator.translate('pronouns.or')} `),
            canonicalName: pronoun.canonicalName,
            description: pronoun.memberPronouns.map((memberPronoun) => memberPronoun.description),
            normative: pronoun.memberPronouns.every((memberPronoun) => memberPronoun.normative),
            nullPronoun: false,
            morphemes: convertMorphemesForInterchangeablePronoun(pronoun, 'spelling'),
            pronunciations: convertMorphemesForInterchangeablePronoun(pronoun, 'pronunciation'),
            plural: pronoun.memberPronouns.map((memberPronoun) => memberPronoun.plural),
            pluralHonorific: pronoun.memberPronouns.map((memberPronoun) => memberPronoun.pluralHonorific),
            aliases: [],
            history: '',
            pronounceable: false,
            thirdForm: null,
            smallForm: null,
            sourcesInfo: null,
            examples: addExamples(pronoun, examples),
        };
    } else {
        return {
            name: pronoun.name(),
            canonicalName: pronoun.canonicalName,
            description: pronoun.description,
            normative: pronoun.normative,
            nullPronoun: pronoun.kind === 'null',
            morphemes: convertMorphemesForPronoun(pronoun, 'spelling'),
            pronunciations: convertMorphemesForPronoun(pronoun, 'pronunciation'),
            plural: [pronoun.plural],
            pluralHonorific: [pronoun.pluralHonorific],
            aliases: pronoun.aliases,
            history: pronoun.history,
            pronounceable: hasPronounceableMorphemes(pronoun),
            thirdForm: pronoun.thirdForm,
            smallForm: pronoun.smallForm,
            sourcesInfo: pronoun.sourcesInfo,
            examples: addExamples(pronoun, examples),
        };
    }
};
