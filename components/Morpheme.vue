<script setup lang="ts">
import type { Pronoun } from '~/src/classes.ts';
import { intersection } from '~/src/sets.ts';
import { useMainStore } from '~/store/index.ts';

const props = withDefaults(defineProps<{
    pronoun: Pronoun;
    morpheme: string;
    counter?: number;

    prepend?: string;
    append?: string;
    highlightsMorphemes?: Set<string>;
}>(), {
    counter: 0,
    prepend: '',
    append: '',
    highlightsMorphemes: (props) => {
        if (props.morpheme.startsWith('\'')) {
            return new Set([props.morpheme.substring(1)]);
        }
        return new Set([props.morpheme]);
    },
});

const { highlightMorphemes } = useMainStore();
const { highlightedMorphemes } = storeToRefs(useMainStore());

const isHighlighted = computed((): boolean => {
    return intersection(props.highlightsMorphemes, highlightedMorphemes.value).size > 0;
});
</script>

<template>
    <span
        :class="['morpheme', 'rounded', isHighlighted ? 'text-bg-primary' : '']"
        @mouseenter="highlightMorphemes(highlightsMorphemes)"
        @mouseleave="highlightMorphemes(new Set())"
    ><Spelling escape :text="prepend + pronoun.getMorpheme(morpheme, counter) + append" /></span>
</template>

<style>
    .morpheme {
        margin: 0 -0.15rem;
        padding: 0 0.15rem;
    }
</style>
