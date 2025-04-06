import type { Config } from '~/locale/config.ts';
import { capitalise, escapePronunciationString } from '~/src/helpers.ts';
import type { MorphemeValues } from '~/src/language/morphemes.ts';

export type ExamplePart = string | ExamplePartMorpheme;

interface ExamplePartMorpheme {
    type: 'morpheme';
    morpheme: string;
    capitalise?: boolean;
}

export class Example {
    parts: ExamplePart[];

    constructor(parts: ExamplePart[]) {
        this.parts = parts;
    }

    static parse(example: string): Example {
        const parts: ExamplePart[] = [];
        let lastPosition = 0;

        for (const match of example.matchAll(/{(?<capitalise>'?)(?<morpheme>[a-z0-9_]+)}/g)) {
            if (match.groups === undefined) {
                continue;
            }
            const textBefore = example.substring(lastPosition, match.index);
            if (textBefore.length) {
                parts.push(textBefore);
            }
            parts.push({ type: 'morpheme', morpheme: match.groups.morpheme, capitalise: !!match.groups.capitalise });
            lastPosition = match.index + match[0].length;
        }

        const textAfter = example.substring(lastPosition);
        if (textAfter.length) {
            parts.push(textAfter);
        }

        return new Example(parts);
    }

    hasMorpheme(morpheme: string): boolean {
        return this.parts.filter((part) => typeof part !== 'string').some((part) => part.morpheme === morpheme);
    }

    requiredMorphemesPresent(morphemeValues: MorphemeValues): boolean {
        return this.parts.filter((part) => typeof part !== 'string')
            .every((part) => morphemeValues.getSpelling(part.morpheme) !== undefined);
    }

    getSpelling(index: number, morphemeValues: MorphemeValues): string | undefined {
        const part = this.parts[index];

        if (typeof part === 'string') {
            return part;
        }
        const spelling = morphemeValues.getSpelling(part.morpheme);
        return spelling !== undefined && part.capitalise ? capitalise(spelling) : spelling;
    }

    toSpellingString(morphemeValues: MorphemeValues): string {
        return this.parts.map((part, index) => this.getSpelling(index, morphemeValues)).join('');
    }

    toPronunciationString(
        config: Config,
        morphemeValues: MorphemeValues,
    ): string {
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

        return this.parts.map((part) => {
            return typeof part === 'string'
                ? escapePronunciationString(part)
                : buildPronunciation(part.morpheme);
        }).join('');
    }
}
