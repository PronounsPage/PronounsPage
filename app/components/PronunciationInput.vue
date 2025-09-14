<script setup lang="ts">
import useConfig from '../composables/useConfig.ts';

import { escapePronunciationString, unescapePronunciationString } from '#shared/helpers.ts';
import type { VoiceKey } from '#shared/pronunciation/voices.ts';

const modelValue = defineModel<string | null>({ required: true });

const config = useConfig();

const rawPronunciation = computed({
    get(): string {
        if (modelValue.value) {
            const phonemes = modelValue.value.substring(1, modelValue.value.length - 1);
            return unescapePronunciationString(phonemes);
        } else {
            return '';
        }
    },
    set(rawPronunciation: string) {
        let pronunciation;
        if (rawPronunciation) {
            pronunciation = `/${escapePronunciationString(rawPronunciation)}/`;
        } else {
            pronunciation = null;
        }

        modelValue.value = pronunciation;
    },
});

const voices = computed((): VoiceKey[] => {
    if (!config.pronunciation?.enabled) {
        return [];
    }
    return config.pronunciation.voices;
});
</script>

<template>
    <div class="input-group input-group-sm w-auto">
        <span class="input-group-text">/</span>
        <input
            v-model="rawPronunciation"
            class="form-control mw-input"
            :placeholder="$t('profile.pronunciation.ipa')"
            maxlength="255"
        >
        <span class="input-group-text">/</span>
        <PronunciationSpeaker
            v-for="voice in voices"
            :key="voice"
            class="btn btn-sm rounded-start-0 btn-outline-secondary"
            :pronunciation="modelValue"
            :voice="voice"
        />
    </div>
</template>
