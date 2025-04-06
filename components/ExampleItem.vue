<script setup lang="ts">
import type { Example } from '~/src/language/examples.ts';
import type { MorphemeValues } from '~/src/language/morphemes.ts';

const props = defineProps<{
    example: Example;
    morphemeValues: MorphemeValues;
    showPronunciation?: boolean;
}>();

const config = useConfig();

const startsWithArabicLetter = /^[\u0621-\u064A]/;
const endsWithArabicLetter = /[\u0621-\u064A]$/;
const zeroWidthJoiner = '\u200d';

const getContent = (index: number): string | undefined => {
    return props.example.getSpelling(index, props.morphemeValues);
};
const getPrepend = (index: number): string => {
    if (getContent(index)?.match(startsWithArabicLetter) &&
        index > 0 && getContent(index - 1)?.match(endsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};
const getAppend = (index: number): string => {
    if (getContent(index)?.match(endsWithArabicLetter) &&
        index < props.example.parts.length - 1 && getContent(index + 1)?.match(startsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};

const processedExampleParts = computed(() => {
    return props.example.parts.map((part, index) => {
        const spelling = getPrepend(index) + getContent(index) + getAppend(index);
        if (typeof part === 'string') {
            return spelling;
        }
        return { type: 'morpheme', spelling, morpheme: part.morpheme };
    });
});

const pronunciation = computed(() => {
    if (!props.showPronunciation) {
        return undefined;
    }
    return props.example.toPronunciationString(config, props.morphemeValues);
});
</script>

<template>
    <template v-for="(part, index) in processedExampleParts" :key="index">
        <Spelling v-if="typeof part === 'string'" :text="part" />
        <strong v-else><Morpheme :morpheme="part.morpheme" :spelling="part.spelling" /></strong>
    </template>
    <slot></slot>
    <Pronunciation v-if="pronunciation" :pronunciation />
</template>
