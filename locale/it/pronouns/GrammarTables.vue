<script setup lang="ts">
import type { Pronoun } from '~/src/classes.ts';
import { loadPronounExamples } from '~/src/data.ts';
import type { Example } from '~/src/language/examples.ts';
import type { GrammarTableDefinition } from '~/src/language/grammarTables.ts';

const props = defineProps<{
    selectedPronoun: Pronoun;
    counter: number;
}>();

const grammarTables: GrammarTableDefinition[] = [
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
                            { morpheme: 'inflection', prefix: '-' },
                            { morpheme: 'plural_inflection', prefix: '-' },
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
                            { morpheme: 'possessive_m', prefix: 'm' },
                            { morpheme: 'plural_possessive_m', prefix: 'm' },
                        ],
                    },
                    {
                        name: '2a persona',
                        morphemeCells: [
                            { morpheme: 'possessive', prefix: 't' },
                            { morpheme: 'plural_possessive', prefix: 't' },
                        ],
                    },
                    {
                        name: '3a persona',
                        morphemeCells: [
                            { morpheme: 'possessive', prefix: 's' },
                            { morpheme: 'plural_possessive', prefix: 's' },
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
                            { morpheme: 'articled_preposition_v', prefix: 'de' },
                            { morpheme: 'plural_articled_preposition_v', prefix: 'de' },
                        ],
                    },
                    {
                        name: '“di” seguito da consonante normale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition', prefix: 'de' },
                            { morpheme: 'plural_articled_preposition', prefix: 'de' },
                        ],
                    },
                    {
                        name: '“di” seguito da consonante speciale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_s', prefix: 'de' },
                            { morpheme: 'plural_articled_preposition_s', prefix: 'de' },
                        ],
                    },
                    {
                        name: '“a” seguito da vocale o h muta',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_v', prefix: 'a' },
                            { morpheme: 'plural_articled_preposition_v', prefix: 'a' },
                        ],
                    },
                    {
                        name: '“a” seguito da consonante normale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition', prefix: 'a' },
                            { morpheme: 'plural_articled_preposition', prefix: 'a' },
                        ],
                    },
                    {
                        name: '“a” seguito da consonante speciale',
                        morphemeCells: [
                            { morpheme: 'articled_preposition_s', prefix: 'a' },
                            { morpheme: 'plural_articled_preposition_s', prefix: 'a' },
                        ],
                    },
                ],
            },
        ],
    },
];

const exampleValues = computed(() => ({ morphemeValues: props.selectedPronoun.toMorphemeValues(props.counter) }));

const pronounExamples = await loadPronounExamples();

const examples = computed((): Example[] => {
    return pronounExamples.map((pronounExample) => pronounExample.example(props.selectedPronoun, props.counter));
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
            :example-values
            :examples
        />
    </section>
</template>
