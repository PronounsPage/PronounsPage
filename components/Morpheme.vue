<template>
    <span
        :class="['morpheme', 'rounded', highlightedMorpheme === baseMorpheme ? 'bg-primary text-white' : '']"
        @mouseenter="highlightMorpheme(baseMorpheme)"
        @mouseleave="highlightMorpheme(null)"
        @touchstart="highlightMorpheme(highlightedMorpheme === baseMorpheme ? null : baseMorpheme)"
    ><Spelling escape :text="prepend + pronoun.getMorpheme(morpheme, counter) + append" /></span>
</template>

<script lang="ts">
import Vue from 'vue';
import { Pronoun } from '../src/classes.ts';

export default Vue.extend({
    props: {
        pronoun: { required: true, type: Pronoun },
        morpheme: { required: true, type: String },
        counter: { default: 0, type: Number },

        prepend: { default: '', type: String },
        append: { default: '', type: String },
    },
    computed: {
        highlightedMorpheme() {
            return this.$store.state.highlightedMorpheme;
        },
        baseMorpheme() {
            if (this.morpheme.startsWith('\'')) {
                return this.morpheme.substring(1);
            } else {
                return this.morpheme;
            }
        },
    },
    methods: {
        highlightMorpheme(morpheme: string | null): void {
            this.$store.commit('highlightMorpheme', morpheme);
        },
    },
});
</script>

<style>
    .morpheme {
        margin: 0 -0.15rem;
        padding: 0 0.15rem;
    }
</style>
