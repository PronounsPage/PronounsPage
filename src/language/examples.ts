import type { Config } from '~/locale/config.ts';
import type { ExamplePart } from '~/src/classes.ts';
import { escapePronunciationString } from '~/src/helpers.ts';
import { getBaseMorpheme } from '~/src/language/morphemes.ts';
import type { MorphemeValues } from '~/src/language/morphemes.ts';

export const hasMorpheme = (exampleParts: ExamplePart[], morpheme: string): boolean => {
    return exampleParts.filter((part) => part.variable).some((part) => {
        return getBaseMorpheme(part.str) === morpheme;
    });
};

export const requiredMorphemesPresent = (exampleParts: ExamplePart[], morphemeValues: MorphemeValues): boolean => {
    return exampleParts.filter((part) => part.variable)
        .every((part) => morphemeValues.getSpelling(part.str) !== undefined);
};

export const toPronunciationString = (
    config: Config,
    exampleParts: ExamplePart[],
    morphemeValues: MorphemeValues,
): string | null => {
    const buildPronunciation = (morpheme: string): string | undefined => {
        const pronunciation = morphemeValues.getPronunciation(morpheme);
        if (pronunciation) {
            return pronunciation.startsWith('=') ? pronunciation.substring(1) : `/${pronunciation}/`;
        }

        const spelling = morphemeValues.getSpelling(morpheme);
        if (config.pronunciation?.ipa && spelling) {
            return spelling.split('').map((c) => [' ', ',', '.', ':', ';', '–', '-'].includes(c) ? c : `/${c}/`)
                .join('');
        }

        return spelling;
    };

    return exampleParts.map((part) => {
        return part.variable
            ? buildPronunciation(part.str)
            : escapePronunciationString(part.str);
    }).join('');
};
