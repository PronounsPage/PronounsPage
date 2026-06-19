import { MessageFormat } from 'messageformat';

import { capitalise, escapePronunciationString } from '#shared/helpers.ts';
import type { MorphemeValue, MorphemeValues } from '#shared/language/morphemes.ts';
import { decline, normaliseDeclensionByCase } from '#shared/nouns.ts';
import type { NounStemKey, NounCaseKey, NounClassKey, NounConvention, NounDeclension, Numerus } from '#shared/nouns.ts';
import type { PronounKind } from '#shared/pronouns/pronoun.ts';
import type { Config } from '~~/locale/config.ts';

export type ExamplePart = string | ExamplePartMorpheme | ExamplePartNoun;

export interface ExamplePartMorpheme {
    type: 'morpheme';
    morpheme: string;
    capitalise?: boolean;
}

export interface ExamplePartNoun {
    type: 'noun';
    stems: Record<string, string>;
    nounClass: NounClassKey;
    caseAbbreviation: NounCaseKey;
    numerus?: Numerus;
}

export interface ExampleValues {
    morphemeValues: MorphemeValues;
    kind?: PronounKind;
    plural?: boolean;
    pluralHonorific?: boolean;
    nounConvention?: NounConvention;
    nounDeclensions?: Record<string, NounDeclension>;
    /**
     * specifies which morpheme should be selected when interchangeable morphemes are defined
     */
    counter: number;
}

const getMorphemeValue = (exampleValues: ExampleValues, morpheme: string): MorphemeValue | undefined => {
    const morphemeValues = exampleValues.morphemeValues[morpheme];
    return morphemeValues[exampleValues.counter % morphemeValues.length];
};

export interface ExamplesDefinition {
    categories?: ExampleCategoryDefinition[];
    sentences: ExampleSource[];
}

export type ExampleSource = string | {
    text: string;
    categories?: string[];
    isHonorific?: boolean;
};

export const parseStems = (stems: string): Record<NounStemKey, string> => {
    return Object.fromEntries((stems).split(',')
        .map((chunk) => {
            if (chunk.includes(':')) {
                return chunk.split(':', 2);
            }
            return ['default', chunk];
        }));
};

export class Example {
    messageFormat: MessageFormat;
    categories: string[];
    isHonorific: boolean;

    constructor(text: string, categories: string[] = [], isHonorific: boolean = false) {
        this.messageFormat = new MessageFormat(undefined, text);
        this.categories = categories;
        this.isHonorific = isHonorific;
    }

    static parse(exampleSource: ExampleSource) {
        if (typeof exampleSource === 'string') {
            return new Example(exampleSource);
        }
        return new Example(exampleSource.text, exampleSource.categories, exampleSource.isHonorific);
    }

    parts(exampleValues: ExampleValues) {
        const parts = this.messageFormat.formatToParts({
            pronoun: {
                kind: exampleValues.kind ?? '',
                numerus: exampleValues.plural ? 'plural' : 'singular',
                numerusHonorific: exampleValues.pluralHonorific ? 'plural' : 'singular',
            },
        });
        return parts.map((part): ExamplePart | undefined => {
            if (part.type === 'text' || part.type === 'string' || part.type === 'bidiIsolation') {
                return part.value;
            }
            if (part.type === 'markup' && part.kind === 'standalone') {
                if (part.name === 'morpheme') {
                    return {
                        type: 'morpheme',
                        morpheme: part.options!.name as string,
                        capitalise: part.options!.capitalise as boolean | undefined,
                    };
                } else if (part.name === 'noun') {
                    return {
                        type: 'noun',
                        stems: parseStems(part.options!.stems as string),
                        nounClass: part.options!.class as NounClassKey,
                        caseAbbreviation: part.options!.case as NounCaseKey,
                        numerus: part.options!.numerus as Numerus | undefined,
                    };
                }
            }
        }).filter((part) => part !== undefined);
    }

    hasMorpheme(exampleValues: ExampleValues, morpheme: string): boolean {
        return this.parts(exampleValues).filter((part) => typeof part !== 'string' && part.type === 'morpheme')
            .some((part) => part.morpheme === morpheme);
    }

    areRequiredExampleValuesPresent(exampleValues: ExampleValues): boolean {
        return this.parts(exampleValues).every((part) => this.getSpelling(part, exampleValues) !== undefined);
    }

    getSpelling(part: ExamplePart, exampleValues: ExampleValues): string | undefined {
        if (typeof part === 'string') {
            return part;
        }
        switch (part.type) {
            case 'morpheme': {
                const spelling = getMorphemeValue(exampleValues, part.morpheme)?.spelling;
                return spelling !== undefined && part.capitalise ? capitalise(spelling) : spelling;
            }
            case 'noun': {
                if (exampleValues.nounConvention === undefined || exampleValues.nounDeclensions === undefined) {
                    return undefined;
                }
                const template = exampleValues.nounConvention.templates[part.nounClass];
                if (template === undefined) {
                    return undefined;
                }
                const numerus = part.numerus ?? 'singular';
                const declensionRaw = exampleValues.nounDeclensions[template.declension][numerus];
                if (declensionRaw === undefined) {
                    return undefined;
                }
                const declension = normaliseDeclensionByCase(declensionRaw);
                const declensionVariant = declension[part.caseAbbreviation];
                return decline(part.stems, declensionVariant, template)[0];
            }
        }
    }

    toSpellingString(exampleValues: ExampleValues): string {
        return this.parts(exampleValues).map((part) => this.getSpelling(part, exampleValues)).join('');
    }

    toPronunciationString(
        config: Config,
        exampleValues: ExampleValues,
    ): string | undefined {
        const buildPronunciation = (morpheme: string): string | false | undefined => {
            const pronunciation = getMorphemeValue(exampleValues, morpheme)?.pronunciation;
            if (pronunciation === false) {
                return false;
            }
            if (pronunciation !== undefined) {
                return pronunciation.startsWith('=') ? pronunciation.substring(1) : `/${pronunciation}/`;
            }

            const spelling = getMorphemeValue(exampleValues, morpheme)?.spelling;
            if (config.pronunciation?.ipa && spelling) {
                return spelling.split('').map((c) => [' ', ',', '.', ':', ';', '–', '-'].includes(c) ? c : `/${c}/`)
                    .join('');
            }

            return spelling;
        };

        const pronunciationParts = this.parts(exampleValues).map((part) => {
            if (typeof part === 'string') {
                return escapePronunciationString(part);
            }
            switch (part.type) {
                case 'morpheme':
                    return buildPronunciation(part.morpheme);
                case 'noun':
                    return this.getSpelling(part, exampleValues);
            }
        });

        if (pronunciationParts.some((part) => part === false)) {
            return undefined;
        }
        return pronunciationParts.join('');
    }
}

export interface ExampleCategoryDefinition {
    /**
     * short description of the category (translated)
     */
    name: string;
    /**
     * which morphemes belong to this category. visible example sentences will contain at least one listed morpheme.
     * if not present, example categories must be assigned to examples using the "categories" field in examples.suml
     */
    morphemes?: string[];
    /**
     * whether this category is only shown in comprehensive view
     * @default false
     */
    comprehensive?: boolean;
}

export class ExampleCategory {
    name: string | undefined;
    examples: Example[];
    comprehensive: boolean;

    constructor(name: string | undefined, examples: Example[], comprehensive: boolean = false) {
        this.name = name;
        this.examples = examples;
        this.comprehensive = comprehensive;
    }

    static from(examples: Example[], exampleCategoryDefinitions: ExampleCategoryDefinition[] | undefined): ExampleCategory[] {
        if (!exampleCategoryDefinitions) {
            return examples.map((example) => new ExampleCategory(undefined, [example]));
        }
        return exampleCategoryDefinitions.map((exampleCategoryDefinition) => {
            const exampleValues = { morphemeValues: {}, counter: 0 };
            const matchingExamples = examples.filter((example) => {
                return exampleCategoryDefinition.morphemes?.some((morpheme) => example.hasMorpheme(exampleValues, morpheme)) ||
                    example.categories?.includes(exampleCategoryDefinition.name);
            });
            return new ExampleCategory(exampleCategoryDefinition.name, matchingExamples, exampleCategoryDefinition.comprehensive);
        });
    }
}
