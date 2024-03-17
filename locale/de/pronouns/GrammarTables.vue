<template>
    <section>
        <h2 class="h4">
            <Icon v="spell-check" />
            <T>pronouns.grammarTable</T><T>quotation.colon</T>
        </h2>
        <div class="table-responsive">
            <table class="table table-sm">
                <thead>
                    <tr>
                        <th v-if="grammarTable.rowHeaderCount" :colspan="grammarTable.rowHeaderCount"></th>
                        <th v-for="header in grammarTable.columnHeader" :key="header.name">
                            <Spelling class="d-none d-md-inline" :text="header.name" />
                            <Tooltip class="d-md-none" :text="header.name">
                                <Spelling :text="header.short" />
                            </Tooltip>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <template v-for="section in grammarTable.sections">
                        <tr
                            v-for="[i, variant] in section.variants.entries()"
                            :key="`${section.header?.name}-${variant.name}`"
                        >
                            <th v-if="i === 0 && grammarTable.rowHeaderCount >= 1" :rowspan="section.variants.length">
                                <template v-if="section.header">
                                    <Spelling class="d-none d-md-inline" :text="section.header.name" />
                                    <Tooltip class="d-md-none" :text="section.header.name">
                                        <Spelling :text="section.header.short" />
                                    </Tooltip>
                                </template>
                            </th>
                            <template v-if="grammarTable.rowHeaderCount >= 2">
                                <th class="pe-0">
                                    <Tooltip v-if="variant.name" class="text-nowrap" :text="variant.name">
                                        {{ variant.numerus === 'singular' ? '⋅' : '⁖' }}
                                        <Icon v-if="variant.icon" :v="variant.icon" />
                                    </Tooltip>
                                </th>
                                <th class="ps-0">
                                    <Spelling class="d-none d-md-inline" :text="variant.name" />
                                </th>
                            </template>
                            <td v-for="morpheme in variant.morphemes" :key="morpheme">
                                <MorphemeWithPronunciation
                                    :pronoun="selectedPronoun"
                                    :morpheme="morpheme"
                                    :counter="counter"
                                />
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>
    </section>
</template>

<script lang="ts">
import Vue from 'vue';
import type { PropType } from 'vue';
import type { Pronoun } from '../../../src/classes.ts';

interface Declension {
    name: string;
    numerus: 'singular' | 'plural';
    icon?: string;
    abbreviation: string;
}

const cases = ['n', 'g', 'd', 'a'];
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

interface GrammarTableDefinition {
    columnHeader: Header[];
    sections: SectionDefinition[];
}

interface Header {
    name: string;
    short: string;
}

interface SectionDefinition {
    header?: Header;
    morphemes: string[] | { base: string, type: string };
}

const grammarTableDefinitions: Record<'simple' | 'comprehensive', GrammarTableDefinition> = {
    simple: {
        columnHeader: [
            {
                name: 'Nominativ',
                short: 'N',
            },
            {
                name: 'Possessiv',
                short: 'P',
            },
            {
                name: 'Dativ',
                short: 'D',
            },
            {
                name: 'Akkusativ',
                short: 'A',
            },
        ],
        sections: [
            {
                morphemes: ['pronoun_n', 'possessive_determiner_m_n', 'pronoun_d', 'pronoun_a'],
            },
        ],
    },
    comprehensive: {
        columnHeader: [
            {
                name: 'Nominativ',
                short: 'N',
            },
            {
                name: 'Genitiv',
                short: 'G',
            },
            {
                name: 'Dativ',
                short: 'D',
            },
            {
                name: 'Akkusativ',
                short: 'A',
            },
        ],
        sections: [
            {
                header: {
                    name: 'Personalpronomen',
                    short: 'Personalp.',
                },
                morphemes: {
                    base: 'pronoun',
                    type: 'case',
                },
            },
            {
                header: {
                    name: 'Possessivartikel',
                    short: 'Possessivart.',
                },
                morphemes: {
                    base: 'possessive_determiner',
                    type: 'declension-with-case',
                },
            },
            {
                header: {
                    name: 'Possessivpronomen',
                    short: 'Possessivp.',
                },
                morphemes: {
                    base: 'possessive_pronoun',
                    type: 'declension-with-case',
                },
            },
            {
                header: {
                    name: 'Relativpronomen',
                    short: 'Relativp.',
                },
                morphemes: {
                    base: 'relative',
                    type: 'case',
                },
            },
            {
                header: {
                    name: 'Demonstrativpronomen',
                    short: 'Demonstrativp.',
                },
                morphemes: {
                    base: 'demonstrative',
                    type: 'case',
                },
            },
        ],
    },
};

const morphemesByCase = (morphemeBase: string): string[] => {
    return cases.map((caseAbbreviation) => `${morphemeBase}_${caseAbbreviation}`);
};

interface GrammarTable {
    columnHeader: Header[];
    rowHeaderCount: number;
    sections: Section[];
}

interface Section {
    header?: Header;
    variants: PronounVariant[];
}

interface PronounVariant {
    name?: string;
    numerus?: 'singular' | 'plural';
    icon?: string;
    morphemes: string[];
}

const expandMorphemesForSection = (sectionMorphemes: SectionDefinition['morphemes']): PronounVariant[] => {
    if (Array.isArray(sectionMorphemes)) {
        return [{ morphemes: sectionMorphemes }];
    } else {
        const morphemeBase = sectionMorphemes.base;
        switch (sectionMorphemes.type) {
            case 'case':
                return [{ morphemes: morphemesByCase(morphemeBase) }];
            case 'declension-with-case':
                return declensions.map((declension) => ({
                    name: declension.name,
                    numerus: declension.numerus,
                    icon: declension.icon,
                    morphemes: morphemesByCase(`${morphemeBase}_${declension.abbreviation}`),
                }));
            default:
                throw new Error(`variant type ${sectionMorphemes.type} is unknown`);
        }
    }
};

const buildVariantsForSection = (
    sectionMorphemes: SectionDefinition['morphemes'],
    pronoun: Pronoun,
    counter: number,
): PronounVariant[] => {
    return expandMorphemesForSection(sectionMorphemes).filter((variant) => {
        return variant.morphemes.some((morpheme) => pronoun.getMorpheme(morpheme, counter) !== null);
    });
};

export default Vue.extend({
    props: {
        selectedPronoun: { required: true, type: Object as PropType<Pronoun> },
        comprehensive: { required: true, type: Boolean },
        counter: { required: true, type: Number },
    },
    computed: {
        grammarTable(): GrammarTable {
            const grammarTableDefinition = grammarTableDefinitions[this.comprehensive ? 'comprehensive' : 'simple'];
            const sections = grammarTableDefinition.sections.map((section) => {
                const variants = buildVariantsForSection(section.morphemes, this.selectedPronoun, this.counter);
                return { header: section.header, variants };
            }).filter((section) => {
                return section.variants.length > 0;
            });
            const rowHeaderCount = Math.max(...sections.map((section) => {
                if (!section.header) {
                    // no row headers at all
                    return 0;
                } else if (!section.variants.some((variant) => variant.name)) {
                    // all row headers have no variants
                    return 1;
                } else {
                    // some row headers have variants, needing a column for the icons and for the text
                    return 3;
                }
            }));
            return { columnHeader: grammarTableDefinition.columnHeader, sections, rowHeaderCount };
        },
    },
});
</script>
