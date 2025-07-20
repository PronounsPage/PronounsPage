<script setup lang="ts">
import { decodeTime } from 'ulid';

import type { Noun } from '~~/shared/classes.ts';
import { loadNounsData } from '~~/shared/data.ts';
import { collapseNounWordsInjectionKey } from '~~/shared/injectionKeys.ts';
import type { Gender, Numerus } from '~~/shared/nouns.ts';

const props = withDefaults(defineProps<{
    noun: Noun;
    gender: Gender;
    numerus?: Numerus;
}>(), {
    numerus: 'singular',
});

const nounsData = await loadNounsData();

const words = computed(() => props.noun.words[props.gender]?.[props.numerus] ?? []);

const collapsibleWords = computed(() => words.value.filter((word) => word.regularity === 'collapsible'));
const collapsibleWordRepresentative = computed(() => {
    const showableCollapsibleWords = collapsibleWords.value.filter((word) => {
        return word.convention === undefined || !nounsData.conventions?.[word.convention].warning;
    });
    // use the id for SSR-stable randomness
    const index = decodeTime(props.noun.id) % showableCollapsibleWords.length;
    return showableCollapsibleWords[index];
});

const collapse = inject(collapseNounWordsInjectionKey, false);

const collapsed = ref(collapse && collapsibleWords.value.length > 1);

const visibleWords = computed(() => {
    if (collapsed.value) {
        return words.value.filter((word) => word.regularity !== 'collapsible');
    }
    return words.value;
});
</script>

<template>
    <ul class="mb-0 ps-0 overflow-auto h-100" :class="`list-${numerus}`">
        <li v-for="(word, i) of visibleWords" :key="i">
            <NounsWordDisplay :word :numerus />
        </li>
        <li v-if="collapsed" class="bg-light rounded">
            <NounsWordDisplay :word="collapsibleWordRepresentative" :numerus />
            <button
                type="button"
                class="btn btn-link d-block btn-sm w-100 text-start ps-0 pt-0 text-wrap"
                @click="collapsed = false"
            >
                <Icon v="plus-circle" />
                <T :params="{ count: collapsibleWords.length }">nouns.conventions.expand</T>
            </button>
        </li>
    </ul>
</template>
