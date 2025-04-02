<script setup lang="ts">
import { loadNounConventions } from '~/src/data.ts';
import type { NounConvention } from '~/src/nouns.ts';

const props = defineProps<{
    nounConventionKey: string;
    nounConvention: NounConvention;
}>();

const nounConventions = await loadNounConventions();

if (nounConventions === undefined) {
    throw new Error('no nounConventions defined');
}

const stem = 'Arbeit';

const template = props.nounConvention.templates.arbeit;
const declension = nounConventions.declensions[template.declension];

const singularExample = computed(() => {
    if (declension.singular?.n === undefined) {
        return undefined;
    }

    return `${props.nounConvention.morphemes.article_n ?? ''} ${stem}${template.suffix}${declension.singular.n}`;
});

const pluralExample = computed(() => {
    if (declension.plural?.n === undefined) {
        return undefined;
    }

    return `die ${stem}${template.suffix}${declension.plural.n}`;
});
</script>

<template>
    <li class="list-group-item d-flex align-items-center flex-wrap">
        <div class="col-12 col-md-4">
            <nuxt-link
                :to="{ name: 'nouns-convention', params: { convention: nounConventionKey } }"
                class="h4"
            >{{ nounConvention.name }}</nuxt-link>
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
            </template></span>
    </li>
</template>
