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
    <div
        v-if="word && (hasDeclension(word, 'singular', nounsData) || hasDeclension(word, 'plural', nounsData))"
        class="col-6 col-md-3 "
    >
        <h4 class="h5">
            {{ nounClass.name }}
        </h4>
        <NounsClassExample
            v-for="numerus of availableNumeri(config)"
            :key="numerus"
            :word
            :numerus
        />
    </div>
</template>
