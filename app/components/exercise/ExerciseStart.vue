<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import { useNuxtApp } from '#app';
import { addPronounInjectionKey } from '#shared/injectionKeys.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { loadPronouns } from '~/src/data.ts';
import type { SoundSetting } from '~/src/exercise.ts';

const pronounPath = defineModel<string | string[] | undefined | null>('pronounPath', { required: true });
const soundSetting = defineModel<SoundSetting>('soundSetting');

const emit = defineEmits<{
    start: [pronoun: PronounOrInterchangeablePronoun];
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const pronouns = await loadPronouns(config);

const pronoun = computed(() => {
    if (typeof pronounPath.value !== 'string') {
        return null;
    }
    return buildPronoun(pronouns, pronounPath.value, config, translator);
});

provide(addPronounInjectionKey, (selectedPronoun) => pronounPath.value = selectedPronoun);

const start = () => {
    if (pronoun.value) {
        emit('start', pronoun.value);
    }
};

onKeyStroke('Enter', start);

const pronounHeader = useTemplateRef('pronounHeader');
watch(pronounPath, async () => {
    pronounHeader.value?.scrollIntoView();
});
</script>

<template>
    <div class="card">
        <div class="card-body">
            <T>exercise.intro</T>
            <section class="my-5">
                <h3 ref="pronounHeader">
                    <Icon v="tags" />
                    <T>pronouns.header</T>
                </h3>
                <p class="text-muted mb-1">
                    <T>exercise.pronouns.select</T><T>quotation.colon</T>
                </p>
                <template v-if="pronoun === null">
                    <PronounsIndex class="mb-2" kinds="exercise" />
                </template>
                <template v-else>
                    <PronounsShortBanner :pronoun class="mb-2" />
                    <button type="button" class="d-block btn btn-secondary mb-2 w-50 mx-auto" @click="pronounPath = null">
                        <Icon v="redo" />
                        <T>exercise.action.change</T>
                    </button>
                </template>
            </section>
            <section class="my-5">
                <h3>
                    <Icon v="volume" />
                    <T>exercise.sound.name</T>
                </h3>
                <ExerciseSoundSettingSwitch v-model="soundSetting" class="mb-2" />
            </section>
        </div>
        <div class="card-footer">
            <button
                type="button"
                class="btn btn-primary w-100"
                :disabled="pronoun === null"
                @click="start"
            >
                <T>exercise.action.start</T>
            </button>
        </div>
    </div>
</template>
