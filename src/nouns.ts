import type { Config } from '~/locale/config.ts';
import { fromUnionEntries } from '~/src/helpers.ts';
import type { GrammarTableDefinition } from '~/src/language/grammarTables.ts';
import type { MorphemeValue } from '~/src/language/morphemes.ts';

export const genders = ['masc', 'fem', 'neutr', 'nb'] as const;
export type Gender = typeof genders[number];

export const gendersWithNumerus = ['masc', 'fem', 'neutr', 'nb', 'mascPl', 'femPl', 'neutrPl', 'nbPl'] as const;

export const availableGenders = (config: Config): Gender[] => {
    return genders.filter((gender) => gender !== 'nb' || config.nouns.nonbinary);
};

export const iconNamesByGender: Record<Gender, string> = {
    masc: 'mars',
    fem: 'venus',
    neutr: 'neuter',
    nb: 'transgender-alt',
};
export const iconUnicodesByGender: Record<Gender, string> = {
    masc: '\uf222',
    fem: '\uf221',
    neutr: '\uf22c',
    nb: '\uf225',
};
export const longIdentifierByGender: Record<Gender, string> = {
    masc: 'masculine',
    fem: 'feminine',
    neutr: 'neuter',
    nb: 'nonbinary',
};

export const numeri = ['singular', 'plural'] as const;
export type Numerus = typeof numeri[number];

export const availableNumeri = (config: Config): readonly Numerus[] => {
    if (config.nouns.plurals) {
        return numeri;
    }
    return ['singular'];
};

export const symbolsByNumeri: Record<Numerus, string> = {
    singular: '⋅',
    plural: '⁖',
};

export interface NounWord {
    spelling: string;
    convention?: keyof Required<NounsData>['conventions'];
    declension?: keyof Required<NounsData>['declensions'] | NounDeclension;
}

export type NounWordsRaw = Partial<Record<Gender, Partial<Record<Numerus, (NounWord | string)[]>>>>;

export type NounWords = Partial<Record<Gender, Partial<Record<Numerus, NounWord[]>>>>;

export interface NounConventionGroup {
    name: string;
    conventions: string[];
    description?: string;
}

export interface NounConvention {
    name: string;
    normative: boolean;
    warning?: string;
    description?: string[];
    morphemes: Record<string, MorphemeValue | string>;
    templates: Record<string, NounConventionTemplate>;
}

interface NounConventionTemplate {
    stem?: string;
    suffix: string;
    declension: string;
}

export interface NounClass {
    exampleStems: Record<string, string>;
}

export interface NounClassExample {
    singular: Record<string, string>;
    plural: Record<string, string>;
}

export interface NounDeclension {
    name?: string;
    singular?: Record<string, string[]>;
    plural?: Record<string, string[]>;
}

export interface NounDeclensionsByFirstCase {
    singular: Record<string, keyof Required<NounsData>['declensions']>;
    plural: Record<string, keyof Required<NounsData>['declensions']>;
}

export const buildNounDeclensionsByFirstCase = (
    config: Config,
    cases: Record<string, string> | undefined,
    declensions: Record<string, NounDeclension> | undefined,
): NounDeclensionsByFirstCase => {
    if (!config.nouns.declension?.enabled || !config.nouns.declension.detect ||
        cases === undefined || declensions === undefined) {
        return { singular: {}, plural: {} };
    }
    const firstCaseAbbreviation = Object.keys(cases)[0];
    return fromUnionEntries(numeri.map((numerus) => {
        return [numerus, Object.fromEntries(Object.entries(declensions)
            .flatMap(([declensionKey, declension]) => {
                const endings = declension[numerus]?.[firstCaseAbbreviation];
                if (endings === undefined) {
                    return [];
                }
                return endings.map((ending) => [ending, declensionKey] as const);
            })
            .toSorted(([suffixA], [suffixB]) => suffixA.length - suffixB.length))] as const;
    }));
};

export interface NounsData {
    cases?: Record<string, string>;
    morphemes?: string[];
    examples?: string[];
    grammarTables?: GrammarTableDefinition[];
    classes?: Record<string, NounClass>;
    classExample?: NounClassExample;
    declensions?: Record<string, NounDeclension>;
    groups?: Record<string, NounConventionGroup>;
    conventions?: Record<string, NounConvention>;
}
