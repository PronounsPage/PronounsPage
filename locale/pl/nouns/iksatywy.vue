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
                <p><Share :title="$t('nouns.xNouns.header')" /></p>
            </div>
            <figure>
                <img src="/img-local/flags/iksatywy.svg" :alt="$t('nouns.xNouns.flag.alt')">
                <!-- <figcaption><T>nouns.xNouns.flag.caption</T></figcaption> -->

                <details class="small mt-3">
                    <summary>
                        <Icon v="user-friends" />
                        Autorstwo
                    </summary>
                    <ul>
                        <li>Oryginalny projekt: <nuxt-link to="/@ausir">@ausir</nuxt-link></li>
                        <li>Projekt redesignu: <nuxt-link to="/@andrea">@andrea</nuxt-link></li>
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
            <div class="border-top table-responsive">
                <table class="table table-striped table-hover table-fixed-3">
                    <thead>
                        <tr>
                            <th class="text-nowrap">
                                <Icon v="mars" />
                                <T>nouns.masculine</T>
                            </th>
                            <th class="text-nowrap">
                                <Icon v="venus" />
                                <T>nouns.feminine</T>
                            </th>
                            <th class="text-nowrap">
                                <Icon v="neuter" />
                                <T>nouns.xNouns.label</T>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="noun in xNouns" :key="noun.id">
                            <td>
                                <ul class="list-singular">
                                    <li v-for="w in noun.masc">
                                        {{ w }}
                                    </li>
                                </ul>
                                <ul class="list-plural">
                                    <li v-for="w in noun.mascPl">
                                        {{ w }}
                                    </li>
                                </ul>
                            </td>
                            <td>
                                <ul class="list-singular">
                                    <li v-for="w in noun.fem">
                                        {{ w }}
                                    </li>
                                </ul>
                                <ul class="list-plural">
                                    <li v-for="w in noun.femPl">
                                        {{ w }}
                                    </li>
                                </ul>
                            </td>
                            <td>
                                <ul class="list-singular">
                                    <li v-for="w in noun.neutr">
                                        <NounsDeclension :word="w" :template="noun.declension" />
                                    </li>
                                </ul>
                                <ul class="list-plural">
                                    <li v-for="w in noun.neutrPl">
                                        <NounsDeclension :word="w" plural :singular-options="noun.neutr" :template="noun.declension" />
                                    </li>
                                </ul>
                            </td>
                        </tr>
                    </tbody>
                </table>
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
                    Końcówki iksatywów są tak regularne, że zamiast pełnego słownika
                    powinien wystarczyć nawet automatyczny generator.
                </p>
                <p>
                    Wpisz poniżej dowolny rzeczownik określający osobę,
                    <strong>w rodzaju męskim liczby pojedynczej</strong>:
                </p>
                <div class="form-group">
                    <input v-model="generatorWord" class="form-control" placeholder="Wpisz rzeczownik w rodzaju męskim liczby pojedynczej">
                </div>
                <div v-if="generatorResult" class="table-responsive">
                    <table class="table table-fixed-3">
                        <thead>
                            <tr>
                                <th class="text-nowrap">
                                    <Icon v="mars" />
                                    <T>nouns.masculine</T>
                                </th>
                                <th class="text-nowrap">
                                    <Icon v="venus" />
                                    <T>nouns.feminine</T>
                                </th>
                                <th class="text-nowrap">
                                    <Icon v="neuter" />
                                    <T>nouns.xNouns.label</T>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <ul class="list-singular">
                                        <li v-for="w in generatorResult.masc">
                                            {{ w }}
                                        </li>
                                    </ul>
                                    <ul class="list-plural">
                                        <li v-for="w in generatorResult.mascPl">
                                            {{ w }}
                                        </li>
                                    </ul>
                                </td>
                                <td>
                                    <ul class="list-singular">
                                        <li v-for="w in generatorResult.fem">
                                            {{ w }}
                                        </li>
                                    </ul>
                                    <ul class="list-plural">
                                        <li v-for="w in generatorResult.femPl">
                                            {{ w }}
                                        </li>
                                    </ul>
                                </td>
                                <td>
                                    <ul class="list-singular">
                                        <li v-for="w in generatorResult.neutr">
                                            <NounsDeclension :word="w" :template="generatorResult.declension" />
                                        </li>
                                    </ul>
                                    <ul class="list-plural">
                                        <li v-for="w in generatorResult.neutrPl">
                                            <NounsDeclension :word="w" :template="generatorResult.declension" plural />
                                        </li>
                                    </ul>
                                </td>
                            </tr>
                        </tbody>
                    </table>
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

<script>
import { useNuxtApp } from 'nuxt/app';

import NounsNav from './NounsNav.vue';
import templates from './iksatywy.tsv';

import useConfig from '~/composables/useConfig.ts';
import { Noun, NounDeclension, SourceLibrary } from '~/src/classes.ts';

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

export default {
    components: { NounsNav },
    setup() {
        const { $translator: translator } = useNuxtApp();
        useSimpleHead({
            title: translator.translate('nouns.xNouns.header'),
            banner: 'img-local/flags/iksatywy.png',
            description: translator.translate('nouns.xNouns.info')[0],
        }, translator);
        return {
            config: useConfig(),
        };
    },
    data() {
        return {
            xNouns: [
                new Noun(this.config, {
                    id: 'astronauta',
                    masc: 'astronauta',
                    fem: 'astronautka',
                    neutr: 'astronautxa',
                    mascPl: 'astronauci',
                    femPl: 'astronautki',
                    neutrPl: 'astronautxx',
                    declension: xDeclension,
                }),
                new Noun(this.config, {
                    id: 'Europejczyk',
                    masc: 'Europejczyk',
                    fem: 'Europejka',
                    neutr: 'Europejkx',
                    mascPl: 'Europejczycy',
                    femPl: 'Europejki',
                    neutrPl: 'Europejkxx',
                    declension: xDeclension,
                }),
                new Noun(this.config, {
                    id: 'przyjaciel',
                    masc: 'przyjaciel',
                    fem: 'przyjaciółka',
                    neutr: 'przyjaciołx',
                    mascPl: 'przyjaciele',
                    femPl: 'przyjaciółki',
                    neutrPl: 'przyjaciołxx',
                    declension: xDeclension,
                }),
                new Noun(this.config, {
                    id: 'twórca',
                    masc: 'twórca',
                    fem: 'twórczyni',
                    neutr: 'twórcx',
                    mascPl: 'twórcy',
                    femPl: 'twórczynie',
                    neutrPl: 'twórcxx',
                    declension: xDeclension,
                }),
                new Noun(this.config, {
                    id: 'radny',
                    masc: 'radny',
                    fem: 'radna',
                    neutr: 'radnx',
                    mascPl: 'radni',
                    femPl: 'radne',
                    neutrPl: 'radnxx',
                    declension: xDeclension,
                }),
            ],
            xDeclension,
            xExtendedDeclension: new NounDeclension({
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
            }),
            sources: undefined,
            templates,
            generatorWord: 'fotograf',
        };
    },
    computed: {
        template() {
            let longestMatch = 0;
            let matchingTemplates = [];
            for (const t of templates) {
                if (!this.generatorWord.endsWith(t.masc)) {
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
        },
        generatorResult() {
            if (!this.template) {
                return null;
            }

            const root = this.generatorWord.substring(0, this.generatorWord.length - this.template.masc.length);

            const result = { id: null };
            for (const k in this.template) {
                if (!this.template.hasOwnProperty(k)) {
                    continue;
                }
                result[k] = this.template[k].split('/').map((ending) => root + ending)
                    .join(' / ');
            }

            result.declension = xDeclension;

            return new Noun(this.config, result);
        },
    },
    async mounted() {
        const rawSources = await $fetch('/api/sources?pronoun=iksatywy');
        this.sources = {
            '': new SourceLibrary(this.config, rawSources).getForPronoun('iksatywy'),
        };
    },
};
</script>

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
