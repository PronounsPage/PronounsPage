<script setup lang="ts">
import { availableNumeri, buildNounWordForNounClassExample, hasDeclension } from '#shared/nouns.ts';
import type { NounClass, NounConvention } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

const props = defineProps<{
    nounClass: WithKey<NounClass>;
    nounConvention: WithKey<NounConvention>;
}>();

const config = useConfig();

const nounsData = await loadNounsData();

if (nounsData === undefined) {
    throw new Error('nounsData is undefined');
}

const word = computed(() => buildNounWordForNounClassExample(props.nounClass, props.nounConvention));
</script>

<template>
    <div v-if="word && (hasDeclension(word, 'singular', nounsData) || hasDeclension(word, 'plural', nounsData))" class="mb-3">
        <h5>{{ nounClass.name }}</h5>
        <div class="d-flex flex-column d-md-grid grid-cols-2 gap-3 ps-2">
            <NounsClassExample
                v-for="numerus of availableNumeri(config)"
                :key="numerus"
                :word
                :numerus
            />
        </div>
    </div>
</template>
