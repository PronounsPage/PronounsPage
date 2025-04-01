<script setup lang="ts">
import type { Example, Pronoun, ExamplePart } from '~/src/classes.ts';

const props = withDefaults(defineProps<{
    example: Example;
    pronoun: Pronoun;
    counter?: number;
    link?: boolean;
    pronunciation?: boolean;
}>(), {
    counter: 0,
});

const startsWithArabicLetter = /^[\u0621-\u064A]/;
const endsWithArabicLetter = /[\u0621-\u064A]$/;
const zeroWidthJoiner = '\u200d';

const exampleParts = computed((): ExamplePart[] => {
    return props.example.parts(props.pronoun, props.counter);
});

const getContent = (index: number): string | null => {
    if (exampleParts.value[index].variable) {
        return props.pronoun.getMorpheme(exampleParts.value[index].str, props.counter);
    }
    return exampleParts.value[index].str;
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
        index < exampleParts.value.length - 1 && getContent(index + 1)?.match(startsWithArabicLetter)) {
        return zeroWidthJoiner;
    }
    return '';
};
</script>

<template>
    <template v-for="(part, index) in exampleParts" :key="index">
        <strong v-if="part.variable"><Morpheme
            :pronoun="pronoun"
            :morpheme="part.str"
            :counter="counter"
            :prepend="getPrepend(index)"
            :append="getAppend(index)"
        /></strong>
        <Spelling v-else :text="getPrepend(index) + part.str + getAppend(index)" />
    </template>
    <small v-if="link">
        (<nuxt-link :to="`/${pronoun.canonicalName}`"><Spelling escape :text="pronoun.canonicalName" /></nuxt-link>)
    </small>
    <Pronunciation
        v-if="pronunciation && pronoun.pronounceable && example.toPronunciationString(pronoun)"
        :pronunciation="example.toPronunciationString(pronoun) as string"
    />
</template>
