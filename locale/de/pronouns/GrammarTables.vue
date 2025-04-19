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

const config = useConfig();

const grammarTables = computed((): GrammarTableDefinition[] => {
    const grammarTables = config.pronouns.grammarTables as
      { simple: GrammarTableDefinition[]; comprehensive: GrammarTableDefinition[] };
    return props.comprehensive ? grammarTables.comprehensive : grammarTables.simple;
});

const exampleValues = computed(() => props.selectedPronoun.toExampleValues(props.counter));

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
