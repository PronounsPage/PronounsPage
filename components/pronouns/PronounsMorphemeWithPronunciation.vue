<script setup lang="ts">
import type { Pronoun, ExamplePart } from '~/src/classes.ts';
import { loadPronounExamples } from '~/src/data.ts';
import { getBaseMorpheme } from '~/src/language/morphemes.ts';

const props = withDefaults(defineProps<{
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
        return new Set([getBaseMorpheme(props.morpheme)]);
    },
});

const examples = await loadPronounExamples();

const exampleParts = computed((): ExamplePart[][] => {
    return examples.map((example) => example.parts(props.pronoun, props.counter));
});
</script>

<template>
    <MorphemeWithPronunciation
        :morpheme
        :morpheme-values="pronoun.toMorphemeValues(counter)"
        :highlights-morphemes
        :example-parts
    />
</template>
