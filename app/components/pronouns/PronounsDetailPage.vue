<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import { SourceLibrary } from '#shared/classes.ts';
import { ExampleCategory } from '#shared/language/examples.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { loadPronounExamples, loadPronounLibrary } from '~/src/data.ts';

const props = defineProps<{
    pronoun: PronounOrInterchangeablePronoun;
    showSources?: boolean;
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const [pronounLibrary, pronounExamples] = await Promise.all([loadPronounLibrary(config), loadPronounExamples()]);

const glue = ` ${translator.translate('pronouns.or')} `;

useSimpleHead({
    title: `${translator.translate('pronouns.intro')}: ${props.pronoun.name(glue)}`,
    description: [
        translator.translate('pronouns.examples.header'),
        translator.translate('pronouns.grammarTable'),
        translator.translate('sources.headerLong'),
    ].filter((x) => !!x).join(', '),
    banner: `api/banner/${props.pronoun.canonicalName}.png`,
}, translator);

const { data: sources } = useFetch('/api/sources', { lazy: true });

const exampleCategories = ExampleCategory.from(pronounExamples, config.pronouns.exampleCategories);
const pronounGroup = pronounLibrary.find(props.pronoun);

const comprehensive = useComprehensive();

const sourceLibrary = computed(() => {
    if (sources.value === undefined) {
        return null;
    }
    return new SourceLibrary(config, sources.value);
});
const groupedSources = computed(() => {
    if (sourceLibrary.value === null || !props.showSources) {
        return {};
    }

    let key = props.pronoun.canonicalName;
    if (config.sources.enabled && config.sources.mergePronouns[key] !== undefined) {
        key = config.sources.mergePronouns[key];
    }
    return sourceLibrary.value.getForPronounExtended(key);
});

const counter = ref(0);
const counterHandle = ref<number | undefined>();
const counterSpeed = ref(3000);

const setCounterInterval = () => {
    if (counterHandle.value) {
        clearInterval(counterHandle.value);
    }
    if (counterSpeed.value > 0) {
        counter.value++;
        counterHandle.value = setInterval((_) => counter.value++, counterSpeed.value);
    }
};

watch(counterSpeed, () => setCounterInterval());
onMounted(() => setCounterInterval());

const counterPause = () => {
    counterSpeed.value = 0;
};
const counterSlow = () => {
    counterSpeed.value = 3000;
};
const counterFast = () => {
    counterSpeed.value = 1000;
};

const activePronoun = computed(() => {
    if (props.pronoun.kind === 'interchangeable') {
        return props.pronoun.getMemberPronounForCounter(counter.value);
    }
    return props.pronoun;
});
</script>

<template>
    <h2
        class="d-flex justify-content-between align-items-start align-items-md-center
                    flex-column flex-md-row gap-2"
    >
        <div>
            <Icon v="tag" />
            <T>pronouns.intro</T><T>quotation.colon</T>
        </div>
        <ComprehensiveSwitch v-model="comprehensive" />
        <div v-if="pronoun.kind === 'interchangeable'" class="btn-group" role="group">
            <button
                type="button"
                :class="['btn btn-sm', counterSpeed === 0 ? 'btn-primary' : 'btn-outline-primary']"
                @click="counterPause"
            >
                <Icon v="pause" />
            </button>
            <button
                type="button"
                :class="['btn btn-sm', counterSpeed === 3000 ? 'btn-primary' : 'btn-outline-primary']"
                @click="counterSlow"
            >
                <Icon v="play" />
            </button>
            <button
                type="button"
                :class="['btn btn-sm', counterSpeed === 1000 ? 'btn-primary' : 'btn-outline-primary']"
                @click="counterFast"
            >
                <Icon v="forward" />
            </button>
        </div>
    </h2>

    <section>
        <div class="alert alert-primary">
            <h2 class="text-center mb-0">
                <template v-if="pronoun.kind !== 'interchangeable'">
                    <strong><Spelling escape :text="pronoun.name()" /></strong><small v-if="pronoun.smallForm">/<Spelling :text="pronoun.morphemes[pronoun.smallForm][0].spelling" /></small>
                </template>
                <template v-else>
                    <template v-for="(memberPronoun, i) in pronoun.memberPronouns" :key="i">
                        <nuxt-link :to="`/${memberPronoun.canonicalName}`">
                            <strong>
                                <Spelling :text="memberPronoun.name()" escape />
                            </strong>
                        </nuxt-link>
                        <span v-if="i < pronoun.memberPronouns.length - 1"><Spelling :text="glue" /></span>
                    </template>
                </template>
            </h2>
            <p v-if="pronoun.description" class="h6 small text-center mb-0 mt-2">
                <em>
                    (<RenderMF2
                        :text="pronoun.kind === 'interchangeable'
                            ? `${$t('pronouns.alt.header')}: ${pronoun.description(glue)}`
                            : pronoun.description"
                    />)
                </em>
            </p>
        </div>
    </section>

    <section>
        <h2 class="h4">
            <Icon v="file-signature" />
            <T>pronouns.examples.header</T><T>quotation.colon</T>
        </h2>

        <ul>
            <template v-for="exampleCategory in exampleCategories" :key="exampleCategory.name">
                <PronounsExampleCategoryListItem
                    v-if="!exampleCategory.comprehensive || comprehensive"
                    :example-category="exampleCategory"
                    :pronouns-choice="[activePronoun]"
                    :counter="counter"
                    show-pronunciation
                />
            </template>
        </ul>
    </section>

    <CensusStat :types="['pronouns']" :items="[pronoun.name(glue)]" colour="info" />

    <section v-if="pronoun.kind !== 'interchangeable' && pronoun.history">
        <template v-for="(part, index) in pronoun.history.split(/{#break\s*\/}/)" :key="index">
            <template v-if="part === '__generator__'">
                <div v-if="config.pronouns.generator?.disclaimer ?? true" class="alert alert-warning">
                    <Icon v="exclamation-triangle" />
                    <T>pronouns.generated</T>
                </div>
            </template>
            <div v-else class="alert alert-light">
                <Icon v="info-circle" />
                <RenderMF2 :text="part" noicons />
            </div>
        </template>
    </section>

    <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

    <PronounsGrammarTables :pronoun="activePronoun" :counter :comprehensive :examples="pronounExamples" />

    <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

    <PronounGroup
        v-if="pronounGroup"
        :pronoun-group="pronounGroup.group"
        :pronouns="pronounGroup.groupPronouns"
    />

    <Avoiding v-if="pronoun.kind === 'null'" />

    <section>
        <Share :title="`${$t('pronouns.intro')}: ${pronoun.name(glue)}`" />
    </section>

    <section v-if="Object.values(groupedSources).filter(x => !!x).length">
        <Literature :pronoun="pronoun" :sources="groupedSources" />
    </section>

    <AdPlaceholder :phkey="['content-2', 'content-mobile-2']" />

    <Separator icon="info" />
    <section class="mb-0">
        <h2 class="h4">
            <Icon v="info-circle" />
            <T>home.whatisit</T>
        </h2>
        <T>home.about</T>
        <Homepage align="center" />
    </section>
</template>
