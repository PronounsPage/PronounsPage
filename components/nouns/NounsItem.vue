<script setup lang="ts">
import { decodeTime } from 'ulid';

import type { Noun } from '~/src/classes.ts';
import { loadNounsData } from '~/src/data.ts';
import { collapseNounWordsInjectionKey } from '~/src/injectionKeys.ts';
import type { Gender, Numerus } from '~/src/nouns.ts';

const props = withDefaults(defineProps<{
    noun: Noun;
    gender: Gender;
    numerus?: Numerus;
}>(), {
    numerus: 'singular',
});

const config = useConfig();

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
    <ul :class="[`list-${numerus}`, 'mb-0 ps-0']">
        <li v-for="(wordRaw, i) of visibleWords" :key="i">
            <NounsAbbreviation v-slot="{ word }" :word-raw>
                <NounsDeclension
                    v-if="config.nouns.declension?.enabled"
                    :word
                    :numerus
                    tooltip
                />
                <Spelling v-else :text="word.spelling" />
            </NounsAbbreviation>
        </li>
        <li v-if="collapsed" class="bg-light rounded">
            <NounsAbbreviation v-slot="{ word }" :word-raw="collapsibleWordRepresentative">
                <NounsDeclension
                    v-if="config.nouns.declension?.enabled"
                    :word
                    :numerus
                    tooltip
                />
                <Spelling v-else :text="word.spelling" />
            </NounsAbbreviation>
            <button
                type="button"
                class="btn btn-link d-block btn-sm w-100 text-start ps-3 pt-0 text-wrap"
                @click="collapsed = false"
            >
                <Icon v="plus-circle" />
                <T :params="{ count: collapsibleWords.length }">nouns.conventions.expand</T>
            </button>
        </li>
    </ul>
</template>
