<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';
import templates from './dukatywy.tsv';

import useConfig from '~/composables/useConfig.ts';
import type { NounTemplatesData } from '~/locale/data.ts';
import { Noun, SourceLibrary } from '~/src/classes.ts';
import type { Source } from '~/src/classes.ts';
import { neutralGenderNameInjectionKey } from '~/src/injectionKeys.ts';
import { availableGenders, genders } from '~/src/nouns.ts';
import type { NounDeclension, NounWords } from '~/src/nouns.ts';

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
    description: translator.translate('nouns.dukajNouns.info')[0],
}, translator);

provide(neutralGenderNameInjectionKey, translator.translate('nouns.dukajNouns.label'));

const dukajNouns = [
    new Noun(config, {
        id: 'astronauta',
        words: {
            masc: {
                singular: [{ spelling: 'astronauta' }],
                plural: [{ spelling: 'astronauci' }],
            },
            fem: {
                singular: [{ spelling: 'astronautka' }],
                plural: [{ spelling: 'astronautki' }],
            },
            neutr: {
                singular: [{ spelling: 'astronautu', declension: dukajDeclension }],
                plural: [{ spelling: 'astronauty', declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'przyjaciel',
        words: {
            masc: {
                singular: [{ spelling: 'przyjaciel' }],
                plural: [{ spelling: 'przyjaciele' }],
            },
            fem: {
                singular: [{ spelling: 'przyjaciółka' }],
                plural: [{ spelling: 'przyjaciółki' }],
            },
            neutr: {
                singular: [{ spelling: 'przyjaciołu', declension: dukajDeclension }],
                plural: [{ spelling: 'przyjacioły', declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'twórca',
        words: {
            masc: {
                singular: [{ spelling: 'twórca' }],
                plural: [{ spelling: 'twórcy' }],
            },
            fem: {
                singular: [{ spelling: 'twórczyni' }],
                plural: [{ spelling: 'twórczynie' }],
            },
            neutr: {
                singular: [{ spelling: 'twórcu', declension: dukajDeclension }],
                plural: [{ spelling: 'twórcy', declension: dukajDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'radny',
        words: {
            masc: {
                singular: [{ spelling: 'radny' }],
                plural: [{ spelling: 'radni' }],
            },
            fem: {
                singular: [{ spelling: 'radna' }],
                plural: [{ spelling: 'radne' }],
            },
            neutr: {
                singular: [{ spelling: 'radnu', declension: dukajAdjectiveDeclension }],
                plural: [{ spelling: 'radny', declension: dukajAdjectiveDeclension }],
            },
        },
    }),
    new Noun(config, {
        id: 'jegomość',
        words: {
            masc: {
                singular: [{ spelling: 'jegomość' }],
                plural: [{ spelling: 'ichmoście' }],
            },
            fem: {
                singular: [{ spelling: 'jejmość' }],
                plural: [{ spelling: 'ichmoście' }],
            },
            neutr: {
                singular: [{ spelling: 'jenumość', declension: 'mość' }],
                plural: [{ spelling: 'ichmoście', declension: 'mość' }],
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
    for (const gender of genders) {
        for (const numerus of ['singular', 'plural'] as const) {
            const genderWithNumerus = `${gender}${numerus === 'singular' ? '' : 'Pl'}` as const;
            words[gender] ??= {};
            words[gender][numerus] = (template.value[genderWithNumerus] ?? '').split('/').map((ending) => {
                let declension = generatorWord.value.endsWith('y') || generatorWord.value.endsWith('i')
                    ? dukajAdjectiveDeclension
                    : dukajDeclension;
                if (template.value?.neutrPl?.endsWith('i')) {
                    declension = dukajIDeclension;
                }
                return {
                    spelling: root + ending,
                    declension,
                };
            });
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
                <CensusStat type="nouns" item="dukatywy" colour="info" />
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
                    <div class="p-3">
                        <h5>⋅ <T>nouns.singular</T></h5>
                        <NounsDeclension :word="{ spelling: '', declension: dukajExtendedDeclension }" open />
                    </div>
                    <div class="p-3">
                        <h5>⁖ <T>nouns.plural</T></h5>
                        <NounsDeclension :word="{ spelling: '', declension: dukajExtendedDeclension }" open plural />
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
