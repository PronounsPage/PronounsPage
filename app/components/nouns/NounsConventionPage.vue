<script setup lang="ts">
import { Example, ExampleCategory } from '#shared/language/examples.ts';
import { normaliseMorphemeValues } from '#shared/language/morphemes.ts';
import type { NounConvention } from '#shared/nouns.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { loadNounsData } from '~/src/data.ts';

const props = defineProps<{
    nounConvention: WithKey<NounConvention>;
}>();

const { $translator: translator } = useNuxtApp();

const nounsData = await loadNounsData();
if (nounsData === undefined) {
    throw new Error('nounsData is undefined');
}

useSimpleHead({
    title: `${translator.translate('nouns.conventions.intro')}: ${props.nounConvention.name}`,
    description: [
        translator.translate('pronouns.examples.header'),
        translator.translate('pronouns.grammarTable'),
    ].filter((x) => !!x).join(', '),
}, translator);

const exampleValues = computed(() => {
    return {
        morphemeValues: normaliseMorphemeValues(props.nounConvention.morphemes),
        nounConvention: props.nounConvention,
        nounDeclensions: nounsData.declensions,
        counter: 0,
    };
});

const examples = computed(() => {
    if (exampleValues.value === undefined) {
        return undefined;
    }
    return nounsData.examples?.sentences.map((example) => Example.parse(example))
        .filter((example) => example.areRequiredExampleValuesPresent(exampleValues.value!));
});

const exampleCategories = ExampleCategory.from(examples.value ?? [], nounsData.examples?.categories);

const nounConventionGroup = computed(() => {
    return Object.values(nounsData.conventionGroups ?? []).find((nounConventionGroup) => {
        return nounConventionGroup.conventions.includes(props.nounConvention.key);
    });
});
</script>

<template>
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
            <template v-for="exampleCategory in exampleCategories" :key="exampleCategory.name">
                <NounsExampleCategoryListItem
                    :example-category
                    :example-values
                />
            </template>
        </ul>
    </section>

    <section v-if="nounConvention.warning || nounConvention.description">
        <div v-if="nounConvention.warning" class="alert alert-warning">
            <Icon v="exclamation-triangle" />
            <RenderMF2 :text="nounConvention.warning" />
        </div>

        <div v-for="(text, index) of nounConvention.description" :key="index" class="alert alert-light">
            <Icon v="info-circle" />
            <RenderMF2 :text />
        </div>
    </section>

    <section>
        <h2 class="h4">
            <Icon v="spell-check" />
            <T>pronouns.grammarTable</T><T>quotation.colon</T>
        </h2>
        <GrammarTable
            v-for="(grammarTable, t) in nounsData.grammarTables"
            :key="t"
            :grammar-table="grammarTable"
            :example-values
            :examples
        />
    </section>

    <section>
        <details
            v-for="classGroup of entriesWithKeys(nounsData.classGroups ?? {})"
            :key="classGroup.key"
            class="border mb-3"
            :open="classGroup.open"
        >
            <summary class="bg-light p-3">
                <h4 class="h5 d-inline">
                    <Spelling :text="classGroup.name" />
                </h4>
            </summary>
            <div class="border-top p-3 pb-0">
                <p>
                    <Spelling :text="classGroup.description" />
                </p>
                <NounsClassItem
                    v-for="classKey of classGroup.classes"
                    :key="classKey"
                    :noun-class="getWithKey(nounsData.classes, classKey)!"
                    :noun-convention
                />
            </div>
        </details>
    </section>

    <section v-if="nounConventionGroup">
        <ul class="list-group mt-4">
            <li class="list-group-item">
                <NounsConventionsIndexGroup :noun-convention-group />
            </li>
            <nuxt-link
                :to="{ name: 'nouns' }"
                class="list-group-item list-group-item-action text-center"
                :title="$t('nouns.conventions.header')"
            >
                <Icon v="ellipsis-h-alt" />
            </nuxt-link>
        </ul>
    </section>

    <section>
        <NounsDictionary load :noun-convention />
    </section>
</template>
