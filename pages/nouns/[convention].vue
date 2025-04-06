<script setup lang="ts">
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { loadNounConventions } from '~/src/data.ts';
import { Example } from '~/src/language/examples.ts';
import { MorphemeValues } from '~/src/language/morphemes.ts';
import type { NounConvention } from '~/src/nouns.ts';

definePageMeta({
    translatedPaths: (config) => {
        return translatedPathByConfigModule(config.nouns).map((nounsRoute) => `${nounsRoute}/:convention`);
    },
});

const { $translator: translator } = useNuxtApp();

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

if (nounConvention) {
    useSimpleHead({
        title: `${translator.translate('nouns.conventions.intro')}: ${nounConvention.name}`,
        description: [
            translator.translate('pronouns.examples.header', {}, false),
            translator.translate('pronouns.grammarTable', {}, false),
        ].filter((x) => !!x).join(', '),
    }, translator);
}

const exampleValues = computed(() => {
    if (nounConventions === undefined || nounConvention === undefined) {
        return undefined;
    }
    return {
        morphemeValues: new MorphemeValues(nounConvention.morphemes),
        nounConvention,
        nounDeclensions: nounConventions.declensions,
    };
});

const examples = computed(() => {
    if (exampleValues.value === undefined) {
        return undefined;
    }
    return nounConventions?.examples.map((example) => Example.parse(example))
        .filter((example) => example.areRequiredExampleValuesPresent(exampleValues.value!));
});
</script>

<template>
    <Page>
        <NotFound v-if="nounConventions === undefined || nounConvention === undefined || exampleValues === undefined" />
        <template v-else>
            <h2>
                <Icon v="book-alt" />
                <T>nouns.conventions.intro</T><T>quotation.colon</T>
            </h2>

            <section>
                <div class="alert alert-primary">
                    <h2 class="text-center mb-0">
                        <strong><Spelling :text="nounConvention.name" /></strong>
                    </h2>
                </div>
            </section>

            <section>
                <h2 class="h4">
                    <Icon v="file-signature" />
                    <T>pronouns.examples.header</T><T>quotation.colon</T>
                </h2>

                <ul>
                    <li v-for="(example, index) of examples" :key="index">
                        <ExampleItem
                            :example
                            :example-values
                        />
                    </li>
                </ul>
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
                    :example-values
                    :examples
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
