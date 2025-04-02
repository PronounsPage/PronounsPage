import type { MorphemeCell, VariantsFromBaseConverter } from '~/src/language/grammarTables.ts';

const cases = ['n', 'g', 'd', 'a'];

interface Declension {
    name: string;
    numerus: 'singular' | 'plural';
    icon?: string;
    abbreviation: string;
}

const declensions: Declension[] = [
    {
        name: 'Singular Femininum',
        numerus: 'singular',
        icon: 'venus',
        abbreviation: 'f',
    },
    {
        name: 'Singular Maskulinum',
        numerus: 'singular',
        icon: 'mars',
        abbreviation: 'm',
    },
    {
        name: 'Singular Neutrum',
        numerus: 'singular',
        icon: 'neutrum',
        abbreviation: 'n',
    },
    {
        name: 'Singular neutral',
        numerus: 'singular',
        icon: 'neuter',
        abbreviation: 'x',
    },
    {
        name: 'Plural',
        numerus: 'plural',
        abbreviation: 'pl',
    },
];

const morphemesByCase = (morphemeBase: string): MorphemeCell[] => {
    return cases.map((caseAbbreviation) => ({ morpheme: `${morphemeBase}_${caseAbbreviation}` }));
};

export default {
    'case': (sectionVariants) => {
        return [{ morphemeCells: morphemesByCase(sectionVariants.base) }];
    },
    'declension-with-case': (sectionVariants) => {
        return declensions.map((declension) => ({
            name: declension.name,
            numerus: declension.numerus,
            icon: declension.icon,
            morphemeCells: morphemesByCase(`${sectionVariants.base}_${declension.abbreviation}`),
        }));
    },
} satisfies VariantsFromBaseConverter;
