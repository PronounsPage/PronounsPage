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
    <ul v-if="declensionByCase" class="list-unstyled small mb-0">
        <li
            v-for="(declensionVariant, caseAbbreviation) of declensionByCase"
            :key="caseAbbreviation"
            class="text-nowrap"
        >
            <strong>
                {{ capitalise(caseAbbreviation) }}
                <small v-if="!condense">({{ nounsData.cases?.[caseAbbreviation] }})</small>
            </strong>
            <Spelling :text="decline(word.stems, declensionVariant).map(spelling => `${articles?.[caseAbbreviation] ?? ''}${spelling}`).join(' / ')" />
        </li>
    </ul>
    <Spelling v-else :text="firstDeclension" />
</template>
