<script setup lang="ts">
import { buildNounWordForNounClassExample, hasDeclension, resolveFirstDeclension } from '#shared/nouns.ts';
import type { NounConvention } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

const props = defineProps<{
    nounConvention: WithKey<NounConvention>;
}>();

const nounsData = await loadNounsData();

if (nounsData === undefined || nounsData.classes === undefined) {
    throw new Error('nounsData is undefined');
}

const nounClass = entriesWithKeys(nounsData.classes)[0];

const word = computed(() => buildNounWordForNounClassExample(nounClass, props.nounConvention));

const singularExample = computed(() => {
    if (word.value === undefined || !hasDeclension(word.value, 'singular', nounsData)) {
        return undefined;
    }

    return resolveFirstDeclension(word.value, 'singular', nounsData);
});

const pluralExample = computed(() => {
    if (word.value === undefined || !hasDeclension(word.value, 'plural', nounsData)) {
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
