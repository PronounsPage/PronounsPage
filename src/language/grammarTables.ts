import type { MorphemeValue } from '~/src/language/morphemes.ts';

export type GrammarTablesDefinition = (GrammarTableDefinition | string)[]
    | { simple: (GrammarTableDefinition | string)[]; comprehensive: (GrammarTableDefinition | string)[] };

export interface Header {
    name: string;
    short?: string;
}

export interface GrammarTableDefinition {
    columnHeader: Header[];
    sections: SectionDefinition[];
}

export interface SectionDefinition {
    header?: Header;
    variants: VariantDefinition[] | VariantsFromBaseDefinition;
}

export interface VariantDefinition {
    name?: string;
    morphemeCells: (string | CellPartDefinition | CellPartDefinition[] | null)[];
}

export interface VariantsFromBaseDefinition {
    base: string;
    type: string;
}

export type VariantsFromBaseConverter = Record<string, (variantsDefinition: VariantsFromBaseDefinition) => Variant[]>;

type CellPartDefinition = MorphemeCellDefinition | Record<'singular' | 'plural', MorphemeCellDefinition>;

export interface MorphemeCellDefinition {
    morpheme: string;
    highlightsMorphemes?: string[];
    prefix?: MorphemeValue | string;
    suffix?: MorphemeValue | string;
}

export interface Variant {
    name?: string;
    numerus?: 'singular' | 'plural';
    icon?: string;
    cells: Cell[];
}

export type Cell = MorphemeDisplay[];

export interface MorphemeDisplay {
    morpheme: string;
    highlightsMorphemes?: Set<string>;
    prefix?: MorphemeValue;
    suffix?: MorphemeValue;
}
