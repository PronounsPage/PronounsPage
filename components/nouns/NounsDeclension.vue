<script setup lang="ts">
import { loadNounsData } from '~/src/data.ts';
import { capitalise } from '~/src/helpers.ts';
import { getFirstDeclension, resolveArticles, resolveDeclensionByCase } from '~/src/nouns.ts';
import type { NounConvention, Numerus, NounWord } from '~/src/nouns.ts';

const props = withDefaults(defineProps<{
    word: NounWord;
    numerus?: Numerus;
    singularOptions?: string[];
    condense?: boolean;
}>(), {
    numerus: 'singular',
});

const nounsData = await loadNounsData();

const nounConvention = computed((): WithKey<NounConvention> | undefined => {
    if (props.word.convention === undefined || nounsData.conventions === undefined) {
        return undefined;
    }
    return { ...nounsData.conventions[props.word.convention], key: props.word.convention };
});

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
            v-for="(endings, caseAbbreviation) of declensionByCase"
            :key="caseAbbreviation"
            class="text-nowrap"
        >
            <strong>
                {{ capitalise(caseAbbreviation) }}
                <small v-if="!condense">({{ nounsData.cases?.[caseAbbreviation] }})</small>
            </strong>
            {{ endings.map(ending => `${articles?.[caseAbbreviation] ?? ''}${word.spelling}${ending}`).join(' / ') }}
        </li>
    </ul>
    <Spelling v-else :text="firstDeclension" />
</template>
