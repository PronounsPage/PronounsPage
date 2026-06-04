<script setup lang="ts">
import type { Pronoun } from '#shared/pronouns/pronoun.ts';
import { loadPronounExamples } from '~/src/data.ts';

withDefaults(defineProps<{
    pronoun: Pronoun;
    morpheme: string;
    counter?: number;
    prepend?: string;
    prependPr?: string;
    append?: string;
    appendPr?: string;
    highlightsMorphemes?: Set<string>;
}>(), {
    counter: 0,
    prepend: '',
    prependPr: '',
    append: '',
    appendPr: '',
    highlightsMorphemes: (props) => {
        return new Set([props.morpheme]);
    },
});

const examples = await loadPronounExamples();
</script>

<template>
    <MorphemeWithPronunciation
        :morpheme
        :example-values="pronoun.toExampleValues(counter)"
        :prefix="{ spelling: prepend, pronunciation: prependPr }"
        :suffix="{ spelling: append, pronunciation: appendPr }"
        :highlights-morphemes
        :examples
    />
</template>
