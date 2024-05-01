<template>
    <span v-if="pronoun.getMorpheme(morpheme, counter)">
        <Morpheme
            :pronoun="pronoun"
            :morpheme="morpheme"
            :counter="counter"
            :prepend="prepend"
            :append="append"
            :highlights-morphemes="highlightsMorphemes"
        />
        <Pronunciation v-if="pronunciation" :pronunciation="pronunciation" text />
    </span>
</template>

<script lang="ts">
import Vue from 'vue';
import type { PropType } from 'vue';
import { Pronoun } from '../src/classes.ts';

export default Vue.extend({
    props: {
        pronoun: { required: true, type: Pronoun },
        morpheme: { required: true, type: String },
        counter: { default: 0, type: Number },

        prepend: { default: '', type: String },
        prependPr: { default: '', type: String },
        append: { default: '', type: String },
        appendPr: { default: '', type: String },
        highlightsMorphemes: { default: undefined, type: Set as PropType<Set<string>> },
    },
    computed: {
        pronunciation(): string | null {
            const pronunciation = this.pronoun.getPronunciation(this.morpheme, this.counter);
            if (!this.pronoun.pronounceable || !pronunciation || pronunciation.startsWith('=')) {
                return null;
            }
            return `/${this.prependPr}${this.pronoun.getPronunciation(this.morpheme, this.counter)}${this.appendPr}/`;
        },
    },
});
</script>
