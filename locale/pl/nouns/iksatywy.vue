<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';
import templates from './iksatywy.tsv';

import useConfig from '~/composables/useConfig.ts';
import type { NounTemplatesData } from '~/locale/data.ts';
import { Noun, NounDeclension, SourceLibrary } from '~/src/classes.ts';
import type { Source } from '~/src/classes.ts';
import { neutralGenderNameInjectionKey } from '~/src/injectionKeys.ts';
import { availableGenders, genders } from '~/src/nouns.ts';
import type { NounWords } from '~/src/nouns.ts';

const xDeclension = new NounDeclension({
    M: 'x',
    D: 'x',
    C: 'x',
    B: 'x',
    N: 'x',
    Msc: 'x',
    W: 'x',
    M_pl: 'xx',
    D_pl: 'xx',
    C_pl: 'xx',
    B_pl: 'xx',
    N_pl: 'xx',
    Msc_pl: 'xx',
    W_pl: 'xx',
});

const xTkaDeclension = new NounDeclension({
    M: 'txa',
    D: 'txy',
    C: 'txie',
    B: 'txę',
    N: 'txą',
    Msc: 'txie',
    W: 'txo',
    M_pl: 'txx',
    D_pl: 'txx',
    C_pl: 'txx',
    B_pl: 'txx',
    N_pl: 'txx',
    Msc_pl: 'txx',
    W_pl: 'txx',
});

const { $translator: translator } = useNuxtApp();
const config = useConfig();

useSimpleHead({
    title: translator.translate('nouns.xNouns.header'),
    banner: `img/${config.locale}/flags/iksatywy.png`,
    description: translator.translate('nouns.xNouns.info')[0],
}, translator);

provide(neutralGenderNameInjectionKey, translator.translate('nouns.xNouns.label'));

const xNouns = [
    new Noun(config, {
        id: 'astronauta',
        words: {
            masc: {
                singular: ['astronauta'],
                plural: ['astronauci'],
            },
            fem: {
                singular: ['astronautka'],
                plural: ['astronautki'],
            },
            neutr: {
                singular: ['astronautxa'],
                plural: ['astronautxx'],
            },
        },
    }, xTkaDeclension),
    new Noun(config, {
        id: 'Europejczyk',
        words: {
            masc: {
                singular: ['Europejczyk'],
                plural: ['Europejczycy'],
            },
            fem: {
                singular: ['Europejka'],
                plural: ['Europejki'],
            },
            neutr: {
                singular: ['Europejkx'],
                plural: ['Europejkxx'],
            },
        },
    }, xDeclension),
    new Noun(config, {
        id: 'przyjaciel',
        words: {
            masc: {
                singular: ['przyjaciel'],
                plural: ['przyjaciele'],
            },
            fem: {
                singular: ['przyjaciółka'],
                plural: ['przyjaciółki'],
            },
            neutr: {
                singular: ['przyjaciołx'],
                plural: ['przyjaciołxx'],
            },
        },
    }, xDeclension),
    new Noun(config, {
        id: 'twórca',
        words: {
            masc: {
                singular: ['twórca'],
                plural: ['twórcy'],
            },
            fem: {
                singular: ['twórczyni'],
                plural: ['twórczynie'],
            },
            neutr: {
                singular: ['twórcx'],
                plural: ['twórcxx'],
            },
        },
    }, xDeclension),
    new Noun(config, {
        id: 'radny',
        words: {
            masc: {
                singular: ['radny'],
                plural: ['radni'],
            },
            fem: {
                singular: ['radna'],
                plural: ['radne'],
            },
            neutr: {
                singular: ['radnx'],
                plural: ['radnxx'],
            },
        },
    }, xDeclension),
];
const xExtendedDeclension = new NounDeclension({
    M: 'tx kosmicznx twórcx',
    D: 'tx kosmicznx twórcx',
    C: 'tx kosmicznx twórcx',
    B: 'tx kosmicznx twórcx',
    N: 'tx kosmicznx twórcx',
    Msc: 'tx kosmicznx twórcx',
    W: 'tx kosmicznx twórcx',

    M_pl: 'txx kosmicznxx twórcxx',
    D_pl: 'txx kosmicznxx twórcxx',
    C_pl: 'txx kosmicznxx twórcxx',
    B_pl: 'txx kosmicznxx twórcxx',
    N_pl: 'txx kosmicznxx twórcxx',
    Msc_pl: 'txx kosmicznxx twórcxx',
    W_pl: 'txx kosmicznxx twórcxx',
});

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
    for (const gender of genders) {
        for (const numerus of ['singular', 'plural'] as const) {
            const genderWithNumerus = `${gender}${numerus === 'singular' ? '' : 'Pl'}` as const;
            words[gender] ??= {};
            words[gender][numerus] = template.value[genderWithNumerus]?.split('/').map((ending) => root + ending) ?? [];
        }
    }

    return new Noun(config, { id: 'generator', words }, xDeclension);
});

const sources = ref<Record<string, Source[] | undefined>>();
onMounted(async () => {
    const rawSources = await $fetch('/api/sources', { query: { pronoun: 'iksatywy' } });
    sources.value = {
        '': new SourceLibrary(config, rawSources).getForPronoun('iksatywy'),
    };
});
</script>

<template>
    <Page>
        <NounsNav />

        <h2>
            <Icon v="comment-times" />
            <T>nouns.xNouns.header</T>
        </h2>

        <div class="d-flex flex-column flex-md-row">
            <div>
                <T>nouns.xNouns.info</T>
                <CensusStat type="nouns" item="iksatywy" colour="info" />
                <Share :title="$t('nouns.xNouns.header')" />
            </div>
            <figure>
                <img src="/img/pl/flags/iksatywy.svg" :alt="$t('nouns.xNouns.flag.alt')">
                <!-- <figcaption><T>nouns.xNouns.flag.caption</T></figcaption> -->

                <details class="small mt-3">
                    <summary>
                        <Icon v="user-friends" />
                        Autorstwo
                    </summary>
                    <ul>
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
                        v-for="noun of xNouns"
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
                    <T>nouns.xNouns.extended.header</T>
                </h4>
            </summary>
            <div class="border-top">
                <div class="d-flex flex-column flex-md-row">
                    <div class="p-3">
                        <h5>⋅ <T>nouns.singular</T></h5>
                        <NounsDeclension word="" :template="xExtendedDeclension" open />
                    </div>
                    <div class="p-3">
                        <h5>⁖ <T>nouns.plural</T></h5>
                        <NounsDeclension word="" :template="xExtendedDeclension" open plural />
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
                    Końcówki iksatywów są proste i regularne, dlatego stworzyłośmy poniższy automatyczny generator.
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
    @import "assets/variables";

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
