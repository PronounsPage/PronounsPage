<script setup lang="ts">
import { resolveDeclensionByCase, resolveFirstDeclension } from '#shared/nouns.ts';
import type { NounWord, Numerus } from '#shared/nouns.ts';
import { loadNounsData, loadNounAbbreviations } from '~/src/data.ts';

const props = defineProps<{
    word: NounWord;
    numerus: Numerus;
}>();

const config = useConfig();

const nounsData = await loadNounsData();
const abbreviations = await loadNounAbbreviations();

const dissectedWord = computed((): { abbrs: Record<string, string | null>; mainWord: NounWord } => {
    const abbrs: Record<string, string | null> = {};
    let spelling = props.word.stems.default.trim();
    let m = null;
    while ((m = spelling.match(/^(\w+\.?) /)) !== null) {
        const abbr = m[1];
        abbrs[abbr] = abbreviations[abbr] || null;
        spelling = spelling.substring(abbr.length + 1).trim();
    }

    return { abbrs, mainWord: { ...props.word, stems: { ...props.word.stems, default: spelling } } };
});

const abbrs = computed((): Record<string, string | null> => dissectedWord.value.abbrs);
const mainWord = computed((): NounWord => dissectedWord.value.mainWord);

const declensionByCase = computed(() => resolveDeclensionByCase(mainWord.value, props.numerus, nounsData));

const nounConvention = computed(() => getWithKey(nounsData.conventions, mainWord.value.convention));
</script>

<template>
    <Popover placement="right" class="d-inline-flex gap-1 w-100">
        <template v-for="(meaning, abbr) in abbrs" :key="abbr">
            <abbr v-if="meaning" :title="meaning">{{ abbr }}</abbr><span v-else>{{ abbr }}</span>
            {{ ' ' }}
        </template><Spelling :text="resolveFirstDeclension(mainWord, numerus, nounsData)" class="flex-grow-1" />
        <Icon v-if="declensionByCase" v="ellipsis-h" class="text-secondary align-self-center me-1" />
        <template v-if="declensionByCase" #content>
            <template v-if="nounConvention">
                <NuxtLink :to="nounConvention.key" class="text-primary-inverted">
                    <Spelling :text="nounConvention.name" />
                </NuxtLink>
            </template>
            <NounsDeclension
                v-if="config.nouns.declension?.enabled"
                :word="mainWord"
                :numerus
            />
        </template>
    </Popover>
</template>

<style lang="scss" scoped>
@import "assets/variables";

abbr {
    text-decoration-color: $text-muted;
}
</style>
