<script setup lang="ts">
import { hasDeclension, symbolsByNumeri } from '#shared/nouns.ts';
import type { NounWord, Numerus } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

withDefaults(defineProps<{
    numerus?: Numerus;
    word: NounWord;
}>(), {
    numerus: 'singular',
});

const nounsData = await loadNounsData();

if (nounsData === undefined) {
    throw new Error('nounsData is undefined');
}
</script>

<template>
    <div v-if="hasDeclension(word, numerus, nounsData)" class="mb-3">
        <h5 class="h6">
            {{ symbolsByNumeri[numerus] }} <T>nouns.{{ numerus }}</T>
        </h5>
        <NounsDeclension :word :numerus />
    </div>
</template>
