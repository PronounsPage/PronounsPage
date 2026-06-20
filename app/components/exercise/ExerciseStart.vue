<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import { useNuxtApp } from '#app';
import { addPronounInjectionKey } from '#shared/injectionKeys.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { loadPronouns } from '~/src/data.ts';
import { soundSettings } from '~/src/exercise.ts';
import type { SoundSetting } from '~/src/exercise.ts';

const pronounPath = defineModel<string | string[] | undefined | null>('pronounPath', { required: true });

const emit = defineEmits<{
    start: [pronoun: PronounOrInterchangeablePronoun, soundSetting: SoundSetting];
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

const soundSetting = ref<SoundSetting>('muted');
const soundSettingIcons: Record<SoundSetting, string> = {
    muted: 'volume-mute',
    read: 'volume-up',
};

provide(addPronounInjectionKey, (selectedPronoun) => pronounPath.value = selectedPronoun);

const start = () => {
    if (pronoun.value) {
        emit('start', pronoun.value, soundSetting.value);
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
            <T>pronouns.exercise.intro</T>
        </div>
        <div class="px-4">
            <h3 ref="pronounHeader">
                <Icon v="tags" />
                <T>pronouns.header</T>
            </h3>
            <template v-if="pronoun === null">
                <PronounsIndex kinds="with-morphemes" />
            </template>
            <div v-else class="d-grid grid-cols-2 align-items-center py-2 gap-2">
                <PronounsShortBanner :pronoun class="mb-0" />
                <button type="button" class="btn btn-secondary" @click="pronounPath = null">
                    <Icon v="redo" />
                    <T>pronouns.exercise.action.change</T>
                </button>
            </div>
            <h3>
                <Icon v="volume" />
                <T>pronouns.exercise.sound.name</T>
            </h3>
            <div class="btn-group w-100 py-2" role="group">
                <button
                    v-for="value of soundSettings"
                    :key="value"
                    type="button"
                    class="btn basis-0"
                    :class="soundSetting === value ? 'btn-secondary' : 'btn-outline-secondary'"
                    :aria-pressed="soundSetting === value"
                    @click="soundSetting = value"
                >
                    <Icon :v="soundSettingIcons[value]" />
                    <T>pronouns.exercise.sound.{{ value }}</T>
                </button>
            </div>
        </div>
        <div class="card-footer">
            <button
                type="button"
                class="btn btn-primary w-100"
                :disabled="pronoun === null"
                @click="start"
            >
                <T>pronouns.exercise.action.start</T>
            </button>
        </div>
    </div>
</template>
