<script setup lang="ts">
import type { Pronoun } from '~/src/classes.ts';
import { loadPronounExamples } from '~/src/data.ts';
import type { Example } from '~/src/language/examples.ts';
import type { GrammarTableDefinition } from '~/src/language/grammarTables.ts';

const props = defineProps<{
    selectedPronoun: Pronoun;
    comprehensive: boolean;
    counter: number;
}>();

const cases = ['n', 'g', 'd', 'a'];

const simpleGrammarTables: GrammarTableDefinition[] = [
    {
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
                variants: [
                    {
                        morphemeCells: [
                            'pronoun_n',
                            {
                                morpheme: 'possessive_determiner_m_n',
                                highlightsMorphemes: ['determiner', 'pronoun'].flatMap((possessiveKind) => {
                                    return ['f', 'm', 'n', 'x', 'pl'].flatMap((genus) => {
                                        return cases.flatMap((casus) => {
                                            return `possessive_${possessiveKind}_${genus}_${casus}`;
                                        });
                                    });
                                }),
                            },
                            'pronoun_d',
                            'pronoun_a',
                        ],
                    },
                ],
            },
        ],
    },
];
const comprehensiveGrammarTables: GrammarTableDefinition[] = [
    {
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
                variants: {
                    base: 'pronoun',
                    type: 'case',
                },
            },
            {
                header: {
                    name: 'Possessivartikel',
                    short: 'Possessivart.',
                },
                variants: {
                    base: 'possessive_determiner',
                    type: 'declension-with-case',
                },
            },
            {
                header: {
                    name: 'Possessivpronomen',
                    short: 'Possessivp.',
                },
                variants: {
                    base: 'possessive_pronoun',
                    type: 'declension-with-case',
                },
            },
            {
                header: {
                    name: 'Relativpronomen',
                    short: 'Relativp.',
                },
                variants: {
                    base: 'relative',
                    type: 'case',
                },
            },
            {
                header: {
                    name: 'Demonstrativpronomen',
                    short: 'Demonstrativp.',
                },
                variants: {
                    base: 'demonstrative',
                    type: 'case',
                },
            },
        ],
    },
    {
        columnHeader: [
            {
                name: '',
                short: '',
            },
        ],
        sections: [
            {
                header: {
                    name: 'weitere Pronomen',
                    short: 'weitere P.',
                },
                variants: [
                    {
                        name: 'gleicher Art',
                        morphemeCells: ['pronoun_equal'],
                    },
                    {
                        name: 'zugehörig',
                        morphemeCells: ['possessive_pronoun_substantivized'],
                    },
                ],
            },
            {
                header: {
                    name: 'Adverbien',
                    short: 'Adverb.',
                },
                variants: [
                    {
                        name: 'wegen',
                        morphemeCells: ['adverb_because'],
                    },
                    {
                        name: 'damals',
                        morphemeCells: ['adverb_back_then'],
                    },
                    {
                        name: 'von',
                        morphemeCells: ['adverb_by'],
                    },
                ],
            },
            {
                header: {
                    name: 'spezifische Adjektive',
                    short: 'spez. Adj.',
                },
                variants: [
                    {
                        morphemeCells: ['adjective_back_then'],
                    },
                ],
            },
        ],
    },
];

const grammarTables = computed((): GrammarTableDefinition[] => {
    return props.comprehensive ? comprehensiveGrammarTables : simpleGrammarTables;
});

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
