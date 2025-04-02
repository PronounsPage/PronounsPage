<script setup lang="ts">
import type { ExamplePart } from '~/src/classes.ts';
import { hasMorpheme, requiredMorphemesPresent } from '~/src/language/examples.ts';
import { getBaseMorpheme } from '~/src/language/morphemes.ts';
import type { MorphemeValues, MorphemeValue } from '~/src/language/morphemes.ts';

const props = withDefaults(defineProps<{
    morpheme: string;
    morphemeValues: MorphemeValues;
    prefix?: MorphemeValue;
    suffix?: MorphemeValue;
    highlightsMorphemes?: Set<string>;
    exampleParts?: ExamplePart[][];
}>(), {
    highlightsMorphemes: (props) => {
        return new Set([getBaseMorpheme(props.morpheme)]);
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

const visibleExampleParts = computed(() => {
    return props.exampleParts?.filter((exampleParts) => {
        return requiredMorphemesPresent(exampleParts, props.morphemeValues) &&
            [...props.highlightsMorphemes.values()].some((morpheme) => hasMorpheme(exampleParts, morpheme));
    });
});
</script>

<template>
    <Popover v-if="spelling" resize>
        <Morpheme :morpheme :spelling :highlights-morphemes />
        <Pronunciation v-if="pronunciation" :pronunciation text />
        <template v-if="visibleExampleParts !== undefined && visibleExampleParts.length > 0" #content>
            <ul class="my-0 ps-3">
                <li v-for="(examplePartsRow, index) in visibleExampleParts" :key="index" class="my-1">
                    <Example :example-parts="examplePartsRow" :morpheme-values />
                </li>
            </ul>
        </template>
    </Popover>
</template>
