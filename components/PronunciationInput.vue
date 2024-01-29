<template>
    <div class="input-group input-group-sm w-auto">
        <span class="input-group-text">/</span>
        <input v-model="rawPronunciation" class="form-control mw-input" :placeholder="$t('profile.pronunciation.ipa')" maxlength="255">
        <span class="input-group-text">/</span>
        <PronunciationSpeaker
            v-for="voice in voices"
            :key="voice"
            class="btn btn-outline-secondary"
            :pronunciation="value"
            :voice="voice"
        />
    </div>
</template>

<script>
import { escapePronunciationString, unescapePronunciationString } from '../src/helpers.js';

export default {
    props: {
        value: { default: null, type: String },
    },
    computed: {
        rawPronunciation: {
            get() {
                if (this.value) {
                    const phonemes = this.value.substring(1, this.value.length - 1);
                    return unescapePronunciationString(phonemes);
                } else {
                    return '';
                }
            },
            set(rawPronunciation) {
                let pronunciation;
                if (rawPronunciation) {
                    pronunciation = `/${escapePronunciationString(rawPronunciation)}/`;
                } else {
                    pronunciation = null;
                }

                this.$emit('input', pronunciation);
            },
        },
        voices() {
            if (this.$config.pronunciation.enabled) {
                return Object.keys(this.$config.pronunciation.voices);
            } else {
                return [];
            }
        },
    },
};
</script>
