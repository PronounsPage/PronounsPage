import type { Cell, CellPart, VariantsFromBaseConverter } from '~~/shared/language/grammarTables.ts';
import type { Numerus } from '~~/shared/nouns.ts';

const cases = ['n', 'g', 'd', 'a'];

interface Category {
    name: string;
    abbreviation: string;
}

interface Declension extends Category {
    numerus: Numerus;
    icon?: string;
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

const definitenessCategories: Category[] = [
    {
        name: 'bestimmt',
        abbreviation: '',
    },
    {
        name: 'unbestimmt',
        abbreviation: 'indefinite_',
    },
];

const adjectiveDeclensions: Category[] = [
    {
        name: 'schwach',
        abbreviation: 'weak',
    },
    {
        name: 'gemischt',
        abbreviation: 'mixed',
    },
    {
        name: 'stark',
        abbreviation: 'strong',
    },
];

const morphemesByCase = (
    morphemeBase: string,
    attributes: Pick<CellPart, 'prefix' | 'suffix'> = {},
): Cell[] => {
    return cases.map((caseAbbreviation) => [{ morpheme: `${morphemeBase}_${caseAbbreviation}`, ...attributes }]);
};

export default {
    'case': (sectionVariants) => {
        return [{ cells: morphemesByCase(sectionVariants.base) }];
    },
    'declension-with-case': (sectionVariants) => {
        return declensions.map((declension) => ({
            name: declension.name,
            numerus: declension.numerus,
            icon: declension.icon,
            cells: morphemesByCase(`${sectionVariants.base}_${declension.abbreviation}`),
        }));
    },
    'definiteness-with-case': (sectionVariants) => {
        return definitenessCategories.map((definitenessCategory) => ({
            name: definitenessCategory.name,
            cells: morphemesByCase(`${definitenessCategory.abbreviation}${sectionVariants.base}`),
        }));
    },
    'adjective-declension-with-case': (sectionVariants) => {
        return adjectiveDeclensions.map((adjectiveDeclension) => {
            const morphemeBase = `${sectionVariants.base}_${adjectiveDeclension.abbreviation}`;
            return {
                name: adjectiveDeclension.name,
                cells: morphemesByCase(morphemeBase, { prefix: { spelling: '-' } }),
            };
        });
    },
} satisfies VariantsFromBaseConverter;
