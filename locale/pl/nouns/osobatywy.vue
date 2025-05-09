<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';

import useConfig from '~/composables/useConfig.ts';
import { Noun, SourceLibrary } from '~/src/classes.ts';
import type { Source } from '~/src/classes.ts';
import { neutralGenderNameInjectionKey } from '~/src/injectionKeys.ts';
import { availableGenders } from '~/src/nouns.ts';

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('nouns.personNouns.header'),
    description: translator.translate('nouns.personNouns.info')[0],
}, translator);

const config = useConfig();

provide(neutralGenderNameInjectionKey, translator.translate('nouns.personNouns.label'));

const personNouns = [
    new Noun(config, {
        id: 'kandydat',
        masc: ['kandydat'],
        fem: ['kandydatka'],
        neutr: ['osoba kandydująca'],
        mascPl: ['kandydaci'],
        femPl: ['kandydatki'],
        neutrPl: ['osoby kandydujące'],
    }),
    new Noun(config, {
        id: 'kucharz',
        masc: ['kucharz'],
        fem: ['kucharka'],
        neutr: ['osoba gotująca', 'osoba kucharska'],
        mascPl: ['kucharze'],
        femPl: ['kucharki'],
        neutrPl: ['osoby gotujące', 'osoby kucharskie'],
    }),
    new Noun(config, {
        id: 'mężczyzna',
        masc: ['mężczyzna'],
        fem: ['kobieta'],
        neutr: ['osoba', 'osoba niebinarna'],
        mascPl: ['mężczyźni'],
        femPl: ['kobiety'],
        neutrPl: ['osoby', 'osoby niebinarne'],
    }),
    new Noun(config, {
        id: 'partner',
        masc: ['partner'],
        fem: ['partnerka'],
        neutr: ['osoba partnerska'],
        mascPl: ['partnerzy'],
        femPl: ['partnerki'],
        neutrPl: ['osoby partnerskie'],
    }),
    new Noun(config, {
        id: 'prezes',
        masc: ['prezes'],
        fem: ['prezeska'],
        neutr: ['osoba prezesująca'],
        mascPl: ['prezesi'],
        femPl: ['prezeski'],
        neutrPl: ['osoby prezesujące'],
    }),
];

const sources = ref<Record<string, Source[] | undefined>>();
onMounted(async () => {
    const rawSources = await $fetch('/api/sources', { query: { pronoun: 'osobatywy' } });
    sources.value = {
        '': new SourceLibrary(config, rawSources).getForPronoun('osobatywy'),
    };
});
</script>

<template>
    <Page>
        <NounsNav />

        <h2>
            <Icon v="user-friends" />
            <T>nouns.personNouns.header</T>
            <small><NormativeBadge /></small>
        </h2>

        <div>
            <T>nouns.personNouns.info</T>
            <CensusStat type="nouns" item="osobatywy" colour="info" />
            <Share :title="$t('nouns.personNouns.header')" />
        </div>

        <section>
            <BlogEntriesList :posts="['krótka-notka-o-osobatywach', 'osobatywy-nie-takie-straszne', 'osoby-polskie']" />
        </section>

        <details open class="border mb-3">
            <summary class="bg-light p-3">
                <h4 class="h5 d-inline">
                    <T>nouns.examples</T>
                </h4>
            </summary>
            <div class="border-top table-responsive nouns-table">
                <div class="container">
                    <div class="row-header p-2 d-grid gap-2 border-top">
                        <div v-for="gender of availableGenders(config)" :key="gender" class="d-none d-md-block bold">
                            <NounsGenderLabel :gender />
                        </div>
                    </div>
                    <div></div>
                    <div
                        v-for="noun of personNouns"
                        :key="noun.id"
                        class="row-content p-2 d-grid gap-2 border-top"
                    >
                        <NounsTableEntry :noun />
                    </div>
                </div>
            </div>
        </details>

        <section v-if="sources && Object.keys(sources).length">
            <Literature :sources="sources" />
        </section>
    </Page>
</template>
