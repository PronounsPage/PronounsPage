<script setup lang="ts">
import type { Example, ExampleValues } from '#shared/language/examples.ts';

const props = defineProps<{
    example: Example;
    exampleValues: ExampleValues;
    showPronunciation?: boolean;
}>();

const config = useConfig();

const startsWithArabicLetter = /^[\u0621-\u064A]/;
const endsWithArabicLetter = /[\u0621-\u064A]$/;
const zeroWidthJoiner = '\u200d';

const parts = computed(() => props.example.parts(props.exampleValues));
const partSpellings = computed(() => parts.value.map((part) => props.example.getSpelling(part, props.exampleValues)));

const getPrepend = (index: number): string => {
    if (partSpellings.value[index]?.match(startsWithArabicLetter) &&
        index > 0 && partSpellings.value[index - 1]?.match(endsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};
const getAppend = (index: number): string => {
    if (partSpellings.value[index]?.match(endsWithArabicLetter) &&
        index < partSpellings.value.length - 1 && partSpellings.value[index + 1]?.match(startsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};

const processedExampleParts = computed(() => {
    return parts.value.map((part, index) => {
        const spelling = getPrepend(index) + partSpellings.value[index] + getAppend(index);
        if (typeof part === 'string') {
            return spelling;
        }
        switch (part.type) {
            case 'morpheme':
                return { type: 'morpheme', spelling, morpheme: part.morpheme } as const;
            case 'noun':
                return { type: 'noun', spelling } as const;
        }
    });
});

const pronunciation = computed(() => {
    if (!props.showPronunciation) {
        return undefined;
    }
    return props.example.toPronunciationString(config, props.exampleValues);
});
</script>

<template>
    <template v-for="(part, index) in processedExampleParts" :key="index">
        <Spelling v-if="typeof part === 'string'" :text="part" />
        <strong v-else>
            <Morpheme v-if="part.type === 'morpheme'" :morpheme="part.morpheme" :spelling="part.spelling" />
            <Spelling v-else :text="part.spelling" />
        </strong>
    </template>
    <slot></slot>
    <Pronunciation v-if="pronunciation" :pronunciation />
</template>
