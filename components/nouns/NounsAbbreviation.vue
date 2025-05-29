<script setup lang="ts">
import { loadNounAbbreviations } from '~/src/data.ts';
import type { NounWord } from '~/src/nouns.ts';

const props = defineProps<{
    wordRaw: NounWord;
}>();

const abbreviations = await loadNounAbbreviations();

const dissectedWord = computed((): { abbrs: Record<string, string | null>; word: NounWord } => {
    const abbrs: Record<string, string | null> = {};
    let spelling = props.wordRaw.spelling.trim();
    let m = null;
    while ((m = spelling.match(/^(\w+\.?) /)) !== null) {
        const abbr = m[1];
        abbrs[abbr] = abbreviations[abbr] || null;
        spelling = spelling.substring(abbr.length + 1).trim();
    }

    return { abbrs, word: { ...props.wordRaw, spelling } };
});

const abbrs = computed((): Record<string, string | null> => dissectedWord.value.abbrs);
const word = computed((): NounWord => dissectedWord.value.word);
</script>

<template>
    <span>
        <template v-for="(meaning, abbr) in abbrs"><abbr v-if="meaning" :title="meaning">{{ abbr }}</abbr><span v-else>{{ abbr }}</span>&nbsp;</template><slot :abbrs :word></slot>
    </span>
</template>

<style lang="scss" scoped>
@import "assets/variables";

abbr {
    text-decoration-color: $text-muted;
}
</style>
