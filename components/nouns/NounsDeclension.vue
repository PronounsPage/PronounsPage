<script setup lang="ts">
import { loadNounsData } from '~/src/data.ts';
import { capitalise } from '~/src/helpers.ts';
import type { NounWord } from '~/src/nouns.ts';

const props = withDefaults(defineProps<{
    word: NounWord;
    plural?: boolean;
    singularOptions?: string[];
    articles?: Record<string, string>;
    open?: boolean;
    condense?: boolean;
    tooltip?: boolean;
}>(), {
    plural: false,
});

const nounsData = await loadNounsData();

const numerus = computed(() => !props.plural ? 'singular' : 'plural');

const declensionByCase = computed((): Record<string, string[]> | undefined => {
    if (props.word.declension === undefined) {
        return undefined;
    }
    if (typeof props.word.declension === 'string') {
        return nounsData.declensions?.[props.word.declension]?.[numerus.value];
    }
    return props.word.declension[numerus.value];
});

const base = computed(() => {
    if (nounsData.cases === undefined || declensionByCase.value === undefined) {
        return props.word.spelling;
    }
    const firstCaseEnding = declensionByCase.value[Object.keys(nounsData.cases)[0]][0].length;
    return props.word.spelling.substring(0, props.word.spelling.length - firstCaseEnding);
});

const visible = ref(props.open);
</script>

<template>
    <span class="position-relative">
        <template v-if="declensionByCase">
            <a v-if="!open" href="#" :class="tooltip && visible ? 'fw-bold' : ''" @click.prevent="visible = !visible"><Spelling :text="word.spelling" /></a>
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
                    {{ endings.map(ending => `${articles?.[caseAbbreviation] ?? ''}${base}${ending}`).join(' / ') }}
                </li>
                <li v-if="tooltip" class="close"><a href="#" @click.prevent="visible = false"><Icon v="times" /></a></li>
            </ul>
        </template>
        <Spelling v-else :text="word.spelling" />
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
