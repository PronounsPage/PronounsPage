import type { Example } from '#shared/language/examples.ts';
import type { Pronoun, PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import type { Translator } from '#shared/translations/translator.ts';

export interface PublicPronoun {
    name: string;
    canonicalName: Pronoun['canonicalName'];
    description: Pronoun['description'] | Pronoun['description'][];
    normative: Pronoun['normative'];
    nullPronoun: boolean;
    morphemes: Pronoun['morphemes'];
    pronunciations: Pronoun['pronunciations'];
    plural: Pronoun['plural'][];
    pluralHonorific: Pronoun['pluralHonorific'][];
    aliases: Pronoun['aliases'];
    history: Pronoun['history'];
    pronounceable: Pronoun['pronounceable'];
    thirdForm: Pronoun['thirdForm'];
    smallForm: Pronoun['smallForm'];
    sourcesInfo: Pronoun['sourcesInfo'];
    examples: string[];
}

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
            morphemes: Object.fromEntries(pronoun.memberPronouns[0].config.pronouns.morphemes.map((morpheme) => {
                return [morpheme, pronoun.memberPronouns.map((memberPronoun) => memberPronoun.morphemes[morpheme] || '').join('&')];
            })),
            pronunciations: Object.fromEntries(pronoun.memberPronouns[0].config.pronouns.morphemes.map((morpheme) => {
                return [morpheme, pronoun.memberPronouns.map((memberPronoun) => memberPronoun.pronunciations[morpheme] || '').join('&')];
            })),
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
            morphemes: pronoun.morphemes,
            pronunciations: pronoun.pronunciations,
            plural: [pronoun.plural],
            pluralHonorific: [pronoun.pluralHonorific],
            aliases: pronoun.aliases,
            history: pronoun.history,
            pronounceable: pronoun.pronounceable,
            thirdForm: pronoun.thirdForm,
            smallForm: pronoun.smallForm,
            sourcesInfo: pronoun.sourcesInfo,
            examples: addExamples(pronoun, examples),
        };
    }
};
