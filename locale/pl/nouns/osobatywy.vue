<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';

import { Noun, SourceLibrary } from '#shared/classes.ts';
import type { Source } from '#shared/classes.ts';
import { neutralGenderNameInjectionKey } from '#shared/injectionKeys.ts';
import { availableGenders } from '#shared/nouns.ts';
import useConfig from '~/composables/useConfig.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathForSingleLocale(config, 'pl', 'osobatywy'),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('nouns.personNouns.header'),
    description: translator.translateList('nouns.personNouns.info')[0],
}, translator);

const config = useConfig();

provide(neutralGenderNameInjectionKey, translator.translate('nouns.personNouns.label'));

const personNouns = [
    new Noun(config, {
        id: 'kandydat',
        words: {
            masc: {
                singular: [{ stems: { default: 'kandydat' } }],
                plural: [{ stems: { default: 'kandydaci' } }],
            },
            fem: {
                singular: [{ stems: { default: 'kandydatka' } }],
                plural: [{ stems: { default: 'kandydatki' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'osoba kandydująca' } }],
                plural: [{ stems: { default: 'osoby kandydujące' } }],
            },
        },
    }),
    new Noun(config, {
        id: 'kucharz',
        words: {
            masc: {
                singular: [{ stems: { default: 'kucharz' } }],
                plural: [{ stems: { default: 'kucharze' } }],
            },
            fem: {
                singular: [{ stems: { default: 'kucharka' } }],
                plural: [{ stems: { default: 'kucharki' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'osoba gotująca' } }, { stems: { default: 'osoba kucharska' } }],
                plural: [{ stems: { default: 'osoby gotujące' } }, { stems: { default: 'osoby kucharskie' } }],
            },
        },
    }),
    new Noun(config, {
        id: 'mężczyzna',
        words: {
            masc: {
                singular: [{ stems: { default: 'mężczyzna' } }],
                plural: [{ stems: { default: 'mężczyźni' } }],
            },
            fem: {
                singular: [{ stems: { default: 'kobieta' } }],
                plural: [{ stems: { default: 'kobiety' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'osoba' } }, { stems: { default: 'osoba niebinarna' } }],
                plural: [{ stems: { default: 'osoby' } }, { stems: { default: 'osoby niebinarne' } }],
            },
        },
    }),
    new Noun(config, {
        id: 'partner',
        words: {
            masc: {
                singular: [{ stems: { default: 'partner' } }],
                plural: [{ stems: { default: 'partnerzy' } }],
            },
            fem: {
                singular: [{ stems: { default: 'partnerka' } }],
                plural: [{ stems: { default: 'partnerki' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'osoba partnerska' } }],
                plural: [{ stems: { default: 'osoby partnerskie' } }],
            },
        },
    }),
    new Noun(config, {
        id: 'prezes',
        words: {
            masc: {
                singular: [{ stems: { default: 'prezes' } }],
                plural: [{ stems: { default: 'prezesi' } }],
            },
            fem: {
                singular: [{ stems: { default: 'prezeska' } }],
                plural: [{ stems: { default: 'prezeski' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'osoba prezesująca' } }],
                plural: [{ stems: { default: 'osoby prezesujące' } }],
            },
        },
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
            <CensusStat :types="['nouns']" :items="['osobatywy']" colour="info" />
            <Share :title="$t('nouns.personNouns.header')" />
        </div>

        <section>
            <BlogEntriesList :posts="['krótka-notka-o-osobatywach', 'osobatywy-nie-takie-straszne', 'osoby-polskie', 'język-neutralny-studium-przypadku']" />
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
