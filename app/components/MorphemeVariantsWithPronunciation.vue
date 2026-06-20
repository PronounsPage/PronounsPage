<script setup lang="ts">
import type { Example, ExampleValues } from '#shared/language/examples.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';

const props = withDefaults(defineProps<{
    morpheme: string;
    exampleValues: ExampleValues;
    prefix?: MorphemeValue;
    suffix?: MorphemeValue;
    highlightsMorphemes?: Set<string>;
    examples?: Example[];
    fixedIndex?: number;
}>(), {
    highlightsMorphemes: (props) => {
        return new Set([props.morpheme]);
    },
});

const visibleExamples = computed(() => {
    return props.examples?.filter((example) => {
        return example.areRequiredExampleValuesPresent(props.exampleValues) &&
            [...props.highlightsMorphemes.values()].some((morpheme) => example.hasMorpheme(props.exampleValues, morpheme));
    });
});
</script>

<template>
    <template
        v-for="(_, morphemeIndex) of exampleValues.morphemeValues[morpheme]"
        :key="morphemeIndex"
    >
        <template v-if="fixedIndex === undefined || morphemeIndex === fixedIndex">
            <template v-if="morphemeIndex > 0 && fixedIndex === undefined">
                /
            </template>
            <MorphemeWithPronunciation
                :morpheme
                :morpheme-index
                :example-values
                :prefix
                :suffix
                :examples="visibleExamples"
            />
        </template>
    </template>
</template>
