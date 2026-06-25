<script setup lang="ts">
import { capitalise } from '#shared/helpers.ts';
import { decline, getFirstDeclension, resolveArticles, resolveDeclensionByCase } from '#shared/nouns.ts';
import type { Numerus, NounWord } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

const props = withDefaults(defineProps<{
    word: NounWord;
    numerus?: Numerus;
    singularOptions?: string[];
    condense?: boolean;
}>(), {
    numerus: 'singular',
});

const nounsData = await loadNounsData();

const nounConvention = computed(() => getWithKey(nounsData.conventions, props.word.convention));

const articles = computed(() => {
    if (nounConvention.value === undefined) {
        return {};
    }
    return resolveArticles(nounConvention.value, props.numerus, nounsData);
});

const declensionByCase = computed(() => resolveDeclensionByCase(props.word, props.numerus, nounsData));

const firstDeclension = computed(() => {
    return getFirstDeclension(props.word, nounsData, articles.value, declensionByCase.value);
});
</script>

<template>
    <ul
        v-if="declensionByCase"
        class="list-unstyled small mb-0 d-grid"
        :class="condense ? 'grid-noun-declension-condensed' : 'grid-noun-declension'"
    >
        <li
            v-for="(declensionVariant, caseAbbreviation) of declensionByCase"
            :key="caseAbbreviation"
            class="d-grid grid-cols-subgrid gap-1 align-items-center"
            :class="condense ? 'col-span-2' : 'col-span-3'"
        >
            <strong class="text-end">{{ capitalise(caseAbbreviation) }}</strong>
            <strong v-if="!condense" class="small">({{ nounsData.cases?.[caseAbbreviation] }})</strong>
            <span class="text-nowrap">
                <template v-for="(spelling, index) of decline(word.stems, declensionVariant)" :key="`${spelling}-${index}`">
                    <template v-if="index > 0">
                        /
                    </template>
                    <Spelling :text="`${articles?.[caseAbbreviation] ?? ''}${spelling}`" />
                </template>
            </span>
        </li>
    </ul>
    <Spelling v-else :text="firstDeclension" />
</template>
