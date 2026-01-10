<script setup lang="ts">
import { buildNounWordForNounClassExample, hasDeclension, symbolsByNumeri } from '#shared/nouns.ts';
import type { NounClass, NounConvention, Numerus } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

const props = withDefaults(defineProps<{
    nounClass: WithKey<NounClass>;
    nounConvention: WithKey<NounConvention>;
    numerus?: Numerus;
}>(), {
    numerus: 'singular',
});

const nounsData = await loadNounsData();

if (nounsData === undefined) {
    throw new Error('nounsData is undefined');
}

const word = computed(() => buildNounWordForNounClassExample(props.nounClass, props.nounConvention));
</script>

<template>
    <div v-if="word && hasDeclension(word, numerus, nounsData)" class="mb-3">
        <h5 class="h6">
            {{ symbolsByNumeri[numerus] }} <T>nouns.{{ numerus }}</T>
        </h5>
        <NounsDeclension :word :numerus />
    </div>
</template>
