<script setup lang="ts">
import { watchIgnorable } from '@vueuse/core';

import type { NounClassInstance } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

const modelValue = defineModel<NounClassInstance | null>({ required: true });

const stemValues = ref<NounClassInstance['stems']>({});
const classKey = ref<NounClassInstance['classKey'] | undefined>();

const { ignoreUpdates } = watchIgnorable(modelValue, () => {
    console.log('update!', modelValue.value);
    stemValues.value = modelValue.value?.stems ?? {};
    classKey.value = modelValue.value?.classKey;
}, { deep: true });

const hasStems = computed(() => {
    return Object.values(stemValues.value).some((stem) => stem);
});

watch([classKey, hasStems], () => {
    ignoreUpdates(() => {
        if (hasStems.value && classKey.value !== undefined) {
            modelValue.value = { classKey: classKey.value, stems: stemValues.value };
        }
    });
});

const nounsData = await loadNounsData();

const id = useId();
</script>

<template>
    <h5><T>nouns.submit.regular.stems.header</T></h5>
    <p><T>nouns.submit.regular.stems.description</T></p>
    <template v-for="stem of entriesWithKeys(nounsData.stems ?? {})" :key="stem.key">
        <label :for="`${id}-stem-${stem.key}`">{{ stem.name }}</label>
        <input
            :id="`${id}-stem-${stem.key}`"
            v-model="stemValues[stem.key]"
            type="text"
            class="form-control form-control-sm"
            :class="stem.key === 'default' ? 'border-primary' : ''"
            :placeholder="stem.example"
        >
    </template>
    <template v-if="hasStems">
        <h5 class="mt-2 mb-0">
            <T>nouns.submit.regular.class.header</T>
        </h5>
        <p>
            <T>nouns.submit.regular.class.description</T>
        </p>
        <NounsClassSelectTable v-model="classKey" :stem-values />
    </template>
</template>
