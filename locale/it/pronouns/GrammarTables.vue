<script setup lang="ts">
import type { ExamplePart, Pronoun } from '~/src/classes.ts';
import { loadPronounExamples } from '~/src/data.ts';
import type { GrammarTable, PronounVariant, SectionDefinition } from '~/src/language/grammarTables.ts';

const props = defineProps<{
    selectedPronoun: Pronoun;
    counter: number;
}>();

const grammarTables: GrammarTable[] = [
    {
        columnHeader: [
            {
                name: 'Nominativo',
                short: 'N',
            },
            {
                name: 'Dativo',
                short: 'D',
            },
            {
                name: 'Accusativo',
                short: 'A',
            },
        ],
        sections: [
            {
                variants: [
                    {
                        morphemeCells: [
                            'pronoun_n',
                            'pronoun_d',
                            'pronoun_a',
                        ],
                    },
                ],
            },
        ],
    },
    {
        columnHeader: [
            {
                name: 'Singolare',
                short: 'Sing.',
            },
            {
                name: 'Plurale',
                short: 'Plur.',
            },
        ],
        sections: [
            {
                header: {
                    name: 'Accordi finali',
                    short: 'Accordi finali',
                },
                variants: [
                    {
                        morphemeCells: [
                            { morpheme: 'inflection', prepend: '-' },
                            { morpheme: 'plural_inflection', prepend: '-' },
                        ],
                    },
                ],
            },
            {
                header: {
                    name: 'Possessivo',
                    short: 'Possessivo',
                },
                variants: [
                    {
                        name: '1a persona',
                        morphemeCells: [
                            { morpheme: 'possessive_m', prepend: 'm' },
                            { morpheme: 'plural_possessive_m', prepend: 'm' },
                        ],
                    },
                    {
                        name: '2a persona',
                        morphemeCells: [
                            { morpheme: 'possessive', prepend: 't' },
                            { morpheme: 'plural_possessive', prepend: 't' },
                        ],
                    },
                    {
                        name: '3a persona',
                        morphemeCells: [
                            { morpheme: 'possessive', prepend: 's' },
                            { morpheme: 'plural_possessive', prepend: 's' },
                        ],
                    },
                ],
            },
            {
                header: {
                    name: 'Articolo determinativo',
                    short: 'Articolo determinativo',
                },
                variants: [
                    {
                        name: 'seguito da vocale o h muta',
                        morphemeCells: [
                            'article_v',
                            'plural_article_vs',
                        ],
                    },
                    {
                        name: 'seguito da consonante normale',
                        morphemeCells: [
                            'article',
                            'plural_article',
                        ],
                    },
                    {
                        name: 'seguito da consonante speciale',
                        morphemeCells: [
                            'article_s',
                            'plural_article_vs',
                        ],
                    },
                ],
            },
            {
                header: {
                    name: 'Articolo indeterminativo',
                    short: 'Articolo indeterminativo',
                },
                variants: [
                    {
                        name: 'seguito da vocale o h muta',
                        morphemeCells: [
                            'indefinite_article_v',
                        ],
                    },
                    {
                        name: 'seguito da consonante normale',
                        morphemeCells: [
                            'indefinite_article',
                        ],
                    },
                    {
                        name: 'seguito da consonante speciale',
                        morphemeCells: [
                            'indefinite_article_s',
                        ],
                    },
                ],
            },
            {
                header: {
                    name: 'Preposizione articolata',
                    short: 'Preposizione articolata',
                },
                variants: [
                    {
                        name: '“di” seguito da vocale o h muta',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_v', prepend: 'de' },
                            { morpheme: 'plural_articled_preposition_v', prepend: 'de' },
                        ],
                    },
                    {
                        name: '“di” seguito da consonante normale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition', prepend: 'de' },
                            { morpheme: 'plural_articled_preposition', prepend: 'de' },
                        ],
                    },
                    {
                        name: '“di” seguito da consonante speciale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_s', prepend: 'de' },
                            { morpheme: 'plural_articled_preposition_s', prepend: 'de' },
                        ],
                    },
                    {
                        name: '“a” seguito da vocale o h muta',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_v', prepend: 'a' },
                            { morpheme: 'plural_articled_preposition_v', prepend: 'a' },
                        ],
                    },
                    {
                        name: '“a” seguito da consonante normale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition', prepend: 'a' },
                            { morpheme: 'plural_articled_preposition', prepend: 'a' },
                        ],
                    },
                    {
                        name: '“a” seguito da consonante speciale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_s', prepend: 'a' },
                            { morpheme: 'plural_articled_preposition_s', prepend: 'a' },
                        ],
                    },
                ],
            },
        ],
    },
];

const morphemeValues = computed(() => props.selectedPronoun.toMorphemeValues(props.counter));

const expandVariantsForSection = (sectionVariants: SectionDefinition['variants']): PronounVariant[] => {
    if (Array.isArray(sectionVariants)) {
        return sectionVariants.map((sectionVariant) => {
            const morphemeCells = sectionVariant.morphemeCells.map((morphemeCell) => {
                if (typeof morphemeCell === 'string') {
                    return { morpheme: morphemeCell };
                }
                return {
                    ...morphemeCell,
                    highlightsMorphemes: morphemeCell.highlightsMorphemes ? new Set(morphemeCell.highlightsMorphemes) : undefined,
                };
            });
            return { ...sectionVariant, morphemeCells };
        });
    } else {
        throw new Error(`variant type ${sectionVariants.type} is unknown`);
    }
};

const examples = await loadPronounExamples();

const exampleParts = computed((): ExamplePart[][] => {
    return examples.map((example) => example.parts(props.selectedPronoun, props.counter));
});
</script>

<template>
    <section>
        <h2 class="h4">
            <Icon v="spell-check" />
            <T>pronouns.grammarTable</T><T>quotation.colon</T>
        </h2>

        <GrammarTable
            v-for="(grammarTable, t) in grammarTables"
            :key="t"
            :grammar-table="grammarTable"
            :morpheme-values
            :expand-variants-for-section
            :example-parts
        />
    </section>
</template>
