<script setup lang="ts">
import { loadNounsData } from '~~/shared/data.ts';
import { resolveFirstDeclension } from '~~/shared/nouns.ts';
import type { NounConvention, NounWord } from '~~/shared/nouns.ts';

const props = defineProps<{
    nounConvention: WithKey<NounConvention>;
}>();

const nounsData = await loadNounsData();

if (nounsData === undefined || nounsData.classes === undefined) {
    throw new Error('nounsData is undefined');
}

const nounClassKey = Object.keys(nounsData.classes)[0];

const template = props.nounConvention.templates[nounClassKey];

const stems = nounsData.classes[nounClassKey].exampleStems;

const stem = computed(() => {
    return stems[template.stem ?? 'default'];
});

const word = computed((): NounWord => ({
    spelling: stem.value + template.suffix,
    convention: props.nounConvention.key,
    declension: template.declension,
}));

const declension = nounsData.declensions?.[template.declension];

const singularExample = computed(() => {
    if (declension?.singular?.n === undefined) {
        return undefined;
    }

    return resolveFirstDeclension(word.value, 'singular', nounsData);
});

const pluralExample = computed(() => {
    if (declension?.plural?.n === undefined) {
        return undefined;
    }

    return resolveFirstDeclension(word.value, 'plural', nounsData);
});
</script>

<template>
    <li>
        <div class="d-flex align-items-center flex-wrap">
            <div class="col-12 col-md-4">
                <nuxt-link :to="nounConvention.key">{{ nounConvention.name }}</nuxt-link>
                <NormativeBadge v-if="nounConvention.normative" />
            </div>
            <span class="col">
                <template v-if="singularExample">
                    ⋅ {{ singularExample }}
                </template>
            </span>
            <span class="col">
                <template v-if="pluralExample">
                    ⁖ {{ pluralExample }}
                </template>
            </span>
        </div>
    </li>
</template>
