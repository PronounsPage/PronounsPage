<template>
    <span>
        <span v-if="text" class="text-muted">
            {{ pronunciation }}
        </span>
        <PronunciationSpeaker v-for="voice in voices" :key="voice"
                              :pronunciation="pronunciation" :voice="voice"
        />
    </span>
</template>

<script>
export default {
    props: {
        pronunciation: { required: true, type: String },
        text: { default: false, type: Boolean },
    },
    computed: {
        voices() {
            if (this.config.pronunciation.enabled) {
                return Object.keys(this.config.pronunciation.voices);
            } else {
                return [];
            }
        },
    },
}
</script>
