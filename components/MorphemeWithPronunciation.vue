<script setup lang="ts">
import type { Example } from '~/src/language/examples.ts';
import type { MorphemeValues, MorphemeValue } from '~/src/language/morphemes.ts';

const props = withDefaults(defineProps<{
    morpheme: string;
    morphemeValues: MorphemeValues;
    prefix?: MorphemeValue;
    suffix?: MorphemeValue;
    highlightsMorphemes?: Set<string>;
    examples?: Example[];
}>(), {
    highlightsMorphemes: (props) => {
        return new Set([props.morpheme]);
    },
});

const spelling = computed(() => {
    const spelling = props.morphemeValues.getSpelling(props.morpheme);
    return (props.prefix?.spelling ?? '') + spelling + (props.suffix?.spelling ?? '');
});

const pronunciation = computed(() => {
    const pronunciation = props.morphemeValues.getPronunciation(props.morpheme);
    if (!pronunciation || pronunciation.startsWith('=')) {
        return undefined;
    }
    return `/${props.prefix?.pronunciation ?? ''}${pronunciation}${props.suffix?.pronunciation ?? ''}/`;
});

const visibleExamples = computed(() => {
    return props.examples?.filter((example) => {
        return example.requiredMorphemesPresent(props.morphemeValues) &&
            [...props.highlightsMorphemes.values()].some((morpheme) => example.hasMorpheme(morpheme));
    });
});
</script>

<template>
    <Popover v-if="spelling" resize>
        <Morpheme :morpheme :spelling :highlights-morphemes />
        <Pronunciation v-if="pronunciation" :pronunciation text />
        <template v-if="visibleExamples !== undefined && visibleExamples.length > 0" #content>
            <ul class="my-0 ps-3">
                <li v-for="(example, index) in visibleExamples" :key="index" class="my-1">
                    <ExampleItem :example :morpheme-values />
                </li>
            </ul>
        </template>
    </Popover>
</template>
