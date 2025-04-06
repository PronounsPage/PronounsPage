<script setup lang="ts">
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

            <section>
                <div class="row d-flex">
                    <NounsClassItem
                        v-for="(nounClass, key) of nounConventions.classes"
                        :key
                        :noun-class="{ ...nounClass, key }"
                        :noun-convention
                    />
                </div>
            </section>
        </template>
    </Page>
</template>
