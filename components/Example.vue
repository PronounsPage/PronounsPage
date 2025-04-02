<script setup lang="ts">
import type { ExamplePart } from '~/src/classes.ts';
import { toPronunciationString } from '~/src/language/examples.ts';
import type { MorphemeValues } from '~/src/language/morphemes.ts';

const props = defineProps<{
    exampleParts: ExamplePart[];
    morphemeValues: MorphemeValues;
    showPronunciation?: boolean;
}>();

const config = useConfig();

const startsWithArabicLetter = /^[\u0621-\u064A]/;
const endsWithArabicLetter = /[\u0621-\u064A]$/;
const zeroWidthJoiner = '\u200d';

const getContent = (index: number): string => {
    if (props.exampleParts[index].variable) {
        return props.morphemeValues.getSpelling(props.exampleParts[index].str) ?? '';
    }
    return props.exampleParts[index].str;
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
        index < props.exampleParts.length - 1 && getContent(index + 1)?.match(startsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};

const processedExampleParts = computed(() => {
    return props.exampleParts.map((part, index) => {
        const spelling = getPrepend(index) + getContent(index) + getAppend(index);
        if (part.variable) {
            return { morpheme: part.str.replace(/^'/, ''), spelling };
        }
        return { spelling };
    });
});

const pronunciation = computed(() => {
    if (!props.showPronunciation) {
        return undefined;
    }
    return toPronunciationString(config, props.exampleParts, props.morphemeValues);
});
</script>

<template>
    <template v-for="(part, index) in processedExampleParts" :key="index">
        <strong v-if="part.morpheme"><Morpheme :morpheme="part.morpheme" :spelling="part.spelling" /></strong>
        <Spelling v-else :text="part.spelling" />
    </template>
    <slot></slot>
    <Pronunciation v-if="pronunciation" :pronunciation />
</template>
