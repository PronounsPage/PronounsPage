<script setup lang="ts">
import { cases } from '~/locale/de/language/grammarTableVariantsConverter.ts';
import { NounDeclension } from '~/src/classes.ts';
import { loadNounConventions } from '~/src/data.ts';
import { MorphemeValues } from '~/src/language/morphemes.ts';
import type { NounConvention } from '~/src/nouns.ts';

definePageMeta({
    translatedPaths: (config) => {
        return translatedPathByConfigModule(config.nouns).map((nounsRoute) => `${nounsRoute}/:convention`);
    },
});

const route = useRoute();

const nounConventions = await loadNounConventions();

const findNounConvention = (nounConventionKey: string): NounConvention | undefined => {
    for (const [key, nounConvention] of Object.entries(nounConventions?.conventions ?? {})) {
        if (key === nounConventionKey) {
            return nounConvention;
        }
    }
};

const nounConvention = typeof route.params.convention === 'string'
    ? findNounConvention(route.params.convention)
    : undefined;

const stem = 'Arbeit';
const pluralArticles: Record<string, string> = {
    n: 'die',
    g: 'der',
    d: 'den',
    a: 'die',
};

const declension = computed(() => {
    if (nounConventions === undefined || nounConvention === undefined) {
        return undefined;
    }

    const template = nounConvention.templates.arbeit;
    const declension = nounConventions.declensions[template.declension];

    const singular = Object.entries(declension.singular ?? {}).map(([caseAbbreviation, declensionSuffix]) => {
        return [caseAbbreviation.toUpperCase(),
            `${nounConvention.morphemes[`article_${caseAbbreviation}`] ?? ''} ${stem}${template.suffix}${declensionSuffix}`];
    });

    const plural = Object.entries(declension.plural ?? {}).map(([caseAbbreviation, declensionSuffix]) => {
        return [`${caseAbbreviation.toUpperCase()}_pl`,
            `${pluralArticles[caseAbbreviation]} ${stem}${template.suffix}${declensionSuffix}`];
    });

    return new NounDeclension(Object.fromEntries([...singular, ...plural]));
});
</script>

<template>
    <Page>
        <NotFound v-if="nounConventions === undefined || nounConvention === undefined" />
        <template v-else>
            <h2>
                <Icon v="book-alt" />
            </h2>

            <section>
                <div class="alert alert-primary">
                    <h2 class="text-center mb-0">
                        <strong><Spelling :text="nounConvention.name" /></strong>
                    </h2>
                </div>
            </section>

            <section v-if="nounConvention.warning || nounConvention.description">
                <div v-if="nounConvention.warning" class="alert alert-warning">
                    <Icon v="exclamation-triangle" />
                    <LinkedText :text="nounConvention.warning" />
                </div>

                <div v-for="(text, index) of nounConvention.description" :key="index" class="alert alert-light">
                    <Icon v="info-circle" />
                    <LinkedText :text />
                </div>
            </section>

            <section>
                <h2 class="h4">
                    <Icon v="spell-check" />
                    <T>pronouns.grammarTable</T><T>quotation.colon</T>
                </h2>
                <GrammarTable
                    v-for="(grammarTable, t) in nounConventions.grammarTables"
                    :key="t"
                    :grammar-table="grammarTable"
                    :morpheme-values="new MorphemeValues(nounConvention.morphemes)"
                />
            </section>

            <section v-if="declension">
                <div class="mb-3">
                    <h5 class="h6">
                        ⋅ <T>nouns.singular</T>
                    </h5>
                    <NounsDeclension word="" :template="declension" open />
                </div>
                <div v-if="Object.keys(declension.plural).length > 0" class="mb-3">
                    <h5 class="h6">
                        ⁖ <T>nouns.plural</T>
                    </h5>
                    <NounsDeclension word="" :template="declension" open plural />
                </div>
            </section>
        </template>
    </Page>
</template>
