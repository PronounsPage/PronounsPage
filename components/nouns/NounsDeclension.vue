<script setup lang="ts">
import { loadNounsData } from '~/src/data.ts';
import { capitalise } from '~/src/helpers.ts';
import { getFirstDeclension, resolveArticles, resolveDeclensionByCase } from '~/src/nouns.ts';
import type { NounConvention, Numerus, NounWord } from '~/src/nouns.ts';

const props = withDefaults(defineProps<{
    word: NounWord;
    numerus?: Numerus;
    singularOptions?: string[];
    open?: boolean;
    condense?: boolean;
    tooltip?: boolean;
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

const visible = ref(props.open);
</script>

<template>
    <span class="position-relative">
        <template v-if="declensionByCase">
            <a v-if="!open" href="#" :class="tooltip && visible ? 'fw-bold' : ''" @click.prevent="visible = !visible"><Spelling :text="firstDeclension" /></a>
            <ul v-if="visible" :class="['list-unstyled', 'small', open ? '' : 'm-2 p-3 pe-5 border bg-light', tooltip ? 'tooltip' : '']">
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
                <li v-if="tooltip" class="close"><a href="#" @click.prevent="visible = false"><Icon v="times" /></a></li>
            </ul>
        </template>
        <Spelling v-else :text="firstDeclension" />
    </span>
</template>

<style lang="scss" scoped>
    ul.tooltip {
        position: absolute;
        top: 1rem;
        left: 0;
        z-index: 999;
        li.close {
            position: absolute;
            top: 1rem;
            right: 1rem;
        }
    }
</style>
