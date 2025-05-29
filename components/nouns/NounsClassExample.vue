<script setup lang="ts">
import { loadNounsData } from '~/src/data.ts';
import type { NounClass, NounConvention, NounWord } from '~/src/nouns.ts';

const props = defineProps<{
    nounClass: NounClass & { key: string };
    nounConvention: NounConvention;
    plural?: boolean;
}>();

const nounsData = await loadNounsData();

if (nounsData === undefined) {
    throw new Error('nounsData is undefined');
}

const template = computed(() => props.nounConvention.templates[props.nounClass.key]);

const stem = computed(() => {
    if (!template.value) {
        return undefined;
    }
    return props.nounClass.exampleStems[template.value.stem ?? 'default'];
});

const word = computed((): NounWord | undefined => {
    if (!stem.value || !template.value) {
        return undefined;
    }
    return {
        spelling: stem.value + template.value.suffix,
        declension: template.value.declension,
    };
});

const numerus = computed(() => {
    return !props.plural ? 'singular' : 'plural';
});

const articles = computed(() => {
    return Object.fromEntries(Object.entries(nounsData.classExample?.[numerus.value] ?? {})
        .map(([caseAbbreviation, article]) => {
            const resolvedArticle = article.replace(/\{([^}]+)}/, (_match, morpheme) => {
                const value = props.nounConvention.morphemes[morpheme];
                if (value === undefined) {
                    return '';
                }
                return typeof value === 'string' ? value : value.spelling;
            });
            return [caseAbbreviation, resolvedArticle];
        }));
});
</script>

<template>
    <div v-if="word" class="mb-3">
        <h5 class="h6">
            <template v-if="!plural">
                ⋅ <T>nouns.singular</T>
            </template>
            <template v-else>
                ⁖ <T>nouns.plural</T>
            </template>
        </h5>
        <NounsDeclension :word :articles open :plural />
    </div>
</template>
