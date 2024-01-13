<template>
    <a
        :class="['mr-2', !pronunciation ? 'disabled' : '']"
        dir="ltr"
        :href="pronunciationLink"
        target="_blank"
        @click.prevent="pronounce()"
    >
        <Icon v="volume" /><sub v-if="name">{{ name }}</sub>
    </a>
</template>


<script>
import { Base64 } from 'js-base64';

export default {
    props: {
        pronunciation: { default: null, type: String },
        voice: { required: true, type: String },
    },
    computed: {
        pronunciationLink() {
            if (this.pronunciation) {
                return `/api/pronounce/${this.voice}/${Base64.encodeURI(this.pronunciation)}`;
            } else {
                return null;
            }
        },
        name() {
            let voices;
            if (this.config.pronunciation.enabled) {
                voices = Object.keys(this.config.pronunciation.voices);
            } else {
                voices = null;
            }
            if (this.config.pronunciation.enabled && voices.length === 1 &&
                this.voice === voices[0]) {
                // don’t show voice name if it is considered the main voice for this locale
                return null;
            } else {
                return this.voice;
            }
        },
    },
    methods: {
        pronounce() {
            const sound = new Audio(this.pronunciationLink);
            sound.play();
        },
    },
};
</script>
