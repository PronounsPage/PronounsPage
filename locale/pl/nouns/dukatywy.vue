<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';
import templates from './dukatywy.tsv';

import { Noun, SourceLibrary } from '#shared/classes.ts';
import type { Source } from '#shared/classes.ts';
import { neutralGenderNameInjectionKey } from '#shared/injectionKeys.ts';
import { availableGenders, normaliseDeclensionByCase, numeri, symbolsByNumeri } from '#shared/nouns.ts';
import type { NounDeclension, NounWords } from '#shared/nouns.ts';
import useConfig from '~/composables/useConfig.ts';
import type { NounTemplatesData } from '~~/locale/data.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathForSingleLocale(config, 'pl', 'dukatywy'),
});

const dukajDeclension: NounDeclension = {
    singular: {
        m: ['u'],
        d: ['u'],
        c: ['u'],
        b: ['u'],
        n: ['um'],
        msc: ['um'],
        w: ['u'],
    },
    plural: {
        m: ['y'],
        d: ['ych'],
        c: ['ym'],
        b: ['ych'],
        n: ['ymi'],
        msc: ['ych'],
        w: ['y'],
    },
};
const dukajAdjectiveDeclension: NounDeclension = {
    singular: {
        m: ['u'],
        d: ['enu'],
        c: ['ewu'],
        b: ['enu'],
        n: ['um'],
        msc: ['um'],
        w: ['u'],
    },
    plural: {
        m: ['y'],
        d: ['ych'],
        c: ['ym'],
        b: ['ych'],
        n: ['ymi'],
        msc: ['ych'],
        w: ['y'],
    },
};
const dukajIDeclension: NounDeclension = {
    singular: {
        m: ['u'],
        d: ['u'],
        c: ['u'],
        b: ['u'],
        n: ['um'],
        msc: ['um'],
        w: ['u'],
    },
    plural: {
        m: ['i'],
        d: ['ich'],
        c: ['im'],
        b: ['ich'],
        n: ['imi'],
        msc: ['ich'],
        w: ['i'],
    },
};

const { $translator: translator } = useNuxtApp();
const config = useConfig();

useSimpleHead({
    title: translator.translate('nouns.dukajNouns.header'),
    banner: `img/${config.locale}/flags/dukaizmy.jpg`,
    description: translator.translateList('nouns.dukajNouns.info')[0],
}, translator);

provide(neutralGenderNameInjectionKey, translator.translate('nouns.dukajNouns.label'));

const dukajNouns = [
    new Noun(config, {
        id: 'astronauta',
        words: {
            masc: {
                singular: [{ stems: { default: 'astronauta' } }],
                plural: [{ stems: { default: 'astronauci' } }],
            },
            fem: {
                singular: [{ stems: { default: 'astronautka' } }],
                plural: [{ stems: { default: 'astronautki' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'astronaut' }, declension: dukajDeclension }],
                plural: [{ stems: { default: 'astronaut' }, declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'przyjaciel',
        words: {
            masc: {
                singular: [{ stems: { default: 'przyjaciel' } }],
                plural: [{ stems: { default: 'przyjaciele' } }],
            },
            fem: {
                singular: [{ stems: { default: 'przyjaciółka' } }],
                plural: [{ stems: { default: 'przyjaciółki' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'przyjacioł' }, declension: dukajDeclension }],
                plural: [{ stems: { default: 'przyjacioł' }, declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'twórca',
        words: {
            masc: {
                singular: [{ stems: { default: 'twórca' } }],
                plural: [{ stems: { default: 'twórcy' } }],
            },
            fem: {
                singular: [{ stems: { default: 'twórczyni' } }],
                plural: [{ stems: { default: 'twórczynie' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'twórc' }, declension: dukajDeclension }],
                plural: [{ stems: { default: 'twórc' }, declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'radny',
        words: {
            masc: {
                singular: [{ stems: { default: 'radny' } }],
                plural: [{ stems: { default: 'radni' } }],
            },
            fem: {
                singular: [{ stems: { default: 'radna' } }],
                plural: [{ stems: { default: 'radne' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'radn' }, declension: dukajAdjectiveDeclension }],
                plural: [{ stems: { default: 'radn' }, declension: dukajAdjectiveDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'jegomość',
        words: {
            masc: {
                singular: [{ stems: { default: 'jegomość' } }],
                plural: [{ stems: { default: 'ichmoście' } }],
            },
            fem: {
                singular: [{ stems: { default: 'jejmość' } }],
                plural: [{ stems: { default: 'ichmoście' } }],
            },
            neutr: {
                singular: [{ stems: { default: 'jenu' }, declension: 'mość' }],
                plural: [{ stems: { default: 'ich' }, declension: 'mość' }],
            },
        },
        // declension: new NounDeclension({
        //     M: 'mość', D: 'mościa', C: 'mościowi', B: 'mościa', N: 'mościem', Msc: 'mościem', W: 'mościu',
        //     M_pl: 'moście', D_pl: 'mościów', C_pl: 'mościom', B_pl: 'mościów', N_pl: 'mościami', Msc_pl: 'mościami', W_pl: 'moście',
        // }),
    }),
];
const dukajExtendedDeclension: NounDeclension = {
    singular: {
        m: ['tenu kosmicznu twórcu'],
        d: ['tenu kosmicznenu twórcu'],
        c: ['tewu kosmicznewu twórcu'],
        b: ['tenu kosmicznenu twórcu'],
        n: ['tum kosmicznum twórcum'],
        msc: ['tum kosmicznum twórcum'],
        w: ['ty kosmicznu twórcu'],
    },
    plural: {
        m: ['teny kosmiczny twórcy'],
        d: ['tych kosmicznych twórcych'],
        c: ['tym kosmicznym twórcym'],
        b: ['tych kosmicznych twórcych'],
        n: ['tymi kosmicznymi twórcymi'],
        msc: ['tych kosmicznych twórcych'],
        w: ['wy kosmiczny twórcy'],
    },
};

const generatorWord = ref('fotograf');

const template = computed((): NounTemplatesData | null => {
    let longestMatch = 0;
    let matchingTemplates: NounTemplatesData[] = [];
    for (const t of templates) {
        if (!generatorWord.value.endsWith(t.masc)) {
            continue;
        }
        if (t.masc.length > longestMatch) {
            longestMatch = t.masc.length;
            matchingTemplates = [t];
        } else if (t.masc.length === longestMatch) {
            matchingTemplates.push(t);
        }
    }

    if (!matchingTemplates.length) {
        return null;
    }

    return matchingTemplates[0];
});

const generatorResult = computed(() => {
    if (!template.value) {
        return null;
    }

    const root = generatorWord.value.substring(0, generatorWord.value.length - (template.value.masc?.length ?? 0));

    const words: NounWords = {};
    for (const gender of availableGenders(config)) {
        for (const numerus of numeri) {
            const genderWithNumerus = `${gender}${numerus === 'singular' ? '' : 'Pl'}` as const;
            let spelling = root + template.value[genderWithNumerus];
            let declension: NounDeclension | undefined = undefined;
            if (gender === 'neutr') {
                declension = generatorWord.value.endsWith('y') || generatorWord.value.endsWith('i')
                    ? dukajAdjectiveDeclension
                    : dukajDeclension;
                if (template.value?.neutrPl?.endsWith('i')) {
                    declension = dukajIDeclension;
                }
                const normalisedDeclension = normaliseDeclensionByCase(declension[numerus]!);
                const firstDeclension = Object.values(normalisedDeclension)[0].suffixes[0];
                spelling = spelling.substring(0, spelling.length - firstDeclension.length);
            }

            words[gender] ??= {};
            words[gender][numerus] = [{
                stems: { default: spelling },
                declension,
            }];
        }
    }

    return new Noun(config, { id: 'generator', words });
});

const sources = ref<Record<string, Source[] | undefined>>();
onMounted(async () => {
    const rawSources = await $fetch('/api/sources', { query: { pronoun: 'dukatywy' } });
    sources.value = {
        '': new SourceLibrary(config, rawSources).getForPronoun('dukatywy'),
    };
});
</script>

<template>
    <Page>
        <NounsNav />

        <h2>
            <Icon v="ghost" />
            <T>nouns.dukajNouns.header</T>
        </h2>

        <div class="d-flex flex-column flex-md-row">
            <div>
                <T>nouns.dukajNouns.info</T>
                <CensusStat :types="['nouns']" :items="['dukatywy']" colour="info" />
                <Share :title="$t('nouns.dukajNouns.header')" />
            </div>
            <figure>
                <img src="/img/pl/flags/dukatywy.svg" :alt="$t('nouns.dukajNouns.flag.alt')">
                <figcaption><T>nouns.dukajNouns.flag.caption</T></figcaption>

                <details class="small mt-3">
                    <summary>
                        <Icon v="user-friends" />
                        Autorstwo
                    </summary>
                    <ul>
                        <li>Oryginalny projekt: <nuxt-link to="/@ausir">@ausir</nuxt-link></li>
                        <li>Projekt: <nuxt-link to="/@andrea">@andrea</nuxt-link></li>
                        <li>Flaga osób niebinarych <a href="https://commons.wikimedia.org/wiki/File:Nonbinary_flag.svg" target="_blank" rel="noopener">Kye Rowan</a> (public domain)</li>
                    </ul>
                </details>
            </figure>
        </div>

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
                        v-for="noun of dukajNouns"
                        :key="noun.id"
                        class="row-content p-2 d-grid gap-2 border-top"
                    >
                        <NounsTableEntry :noun />
                    </div>
                </div>
            </div>
        </details>

        <details open class="border mb-3">
            <summary class="bg-light p-3">
                <h4 class="h5 d-inline">
                    <T>nouns.dukajNouns.extended.header</T>
                </h4>
            </summary>
            <div class="border-top">
                <div class="d-flex flex-column flex-md-row">
                    <div v-for="numerus of numeri" :key="numerus" class="p-3">
                        <h5>{{ symbolsByNumeri[numerus] }} <T>nouns.{{ numerus }}</T></h5>
                        <NounsDeclension :word="{ stems: { default: '' }, declension: dukajExtendedDeclension }" :numerus />
                    </div>
                </div>
            </div>
        </details>

        <details open class="border mb-3">
            <summary class="bg-light p-3">
                <h4 class="h5 d-inline">
                    Generator
                </h4>
            </summary>
            <div class="border-top p-3">
                <p>
                    Końcówki dukatywów są proste i regularne, dlatego stworzyłośmy poniższy automatyczny generator.
                    Jest on z natury uproszczony, dlatego prosimy nie traktować go zbyt poważnie, kod może czasem tworzyć dziwne formy 😉
                </p>
                <p>
                    Wpisz poniżej dowolny rzeczownik określający osobę,
                    <strong>w rodzaju męskim liczby pojedynczej</strong>:
                </p>
                <div class="form-group">
                    <input v-model="generatorWord" class="form-control" placeholder="Wpisz rzeczownik w rodzaju męskim liczby pojedynczej">
                </div>
                <div v-if="generatorResult" class="table-responsive nouns-table">
                    <div class="container">
                        <div class="row-header p-2 d-grid gap-2 border-top">
                            <div v-for="gender of availableGenders(config)" :key="gender" class="d-none d-md-block bold">
                                <NounsGenderLabel :gender />
                            </div>
                        </div>
                        <div></div>
                        <div class="row-content p-2 d-grid gap-2 border-top">
                            <NounsTableEntry :noun="generatorResult" />
                        </div>
                    </div>
                </div>
                <div v-else class="alert alert-warning">
                    <p class="mb-0">
                        Niestety, podane słowo nie pasuje do żadnego naszego szablonu
                    </p>
                </div>
            </div>
        </details>

        <section v-if="sources && Object.keys(sources).length">
            <Literature :sources="sources" />
        </section>
    </Page>
</template>

<style lang="scss" scoped>
    @import "../../../app/assets/variables";

    figure {
        width: 100%;
        max-width: 24rem;
        padding: $spacer;
        img {
            width: 100%;
        }
        figcaption {
            font-size: $small-font-size;
        }
    }
    @include media-breakpoint-up('md') {
        figure {
            min-width: 20rem;
        }
    }
</style>
