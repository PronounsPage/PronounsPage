<template>
    <Page v-if="config.pronouns.enabled">
        <section>
            <Suggested />

            <div
                v-if="config.pronouns.sentence && config.pronouns.sentence.examples"
                class="alert alert-info small mt-3"
            >
                <Icon v="lightbulb-on" />
                <T>pronouns.sentence</T>
                <ul class="mb-0">
                    <li v-for="example in config.pronouns.sentence.examples">
                        <a :href="`https://${example}`" target="_blank" rel="noopener">{{ example }}</a>
                    </li>
                </ul>
                <T v-if="$te('pronouns.domainThanks')">pronouns.domainThanks</T>
            </div>

            <CardsBanner />

            <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

            <ul class="list-group mt-4">
                <template v-for="[group, groupPronouns] in pronounLibrary.split()">
                    <li v-if="!group.hidden" class="list-group-item">
                        <p class="h5">
                            <Spelling :text="group.name" />
                        </p>
                        <p v-if="group.description" class="small my-1">
                            <Icon v="info-circle" />
                            <LinkedText :text="group.description" />
                        </p>
                        <SimplePronounList :pronouns="groupPronouns" />
                    </li>
                </template>
                <li v-if="config.pronouns.generator.enabled" id="generator" class="list-group-item">
                    <p class="h5">
                        <T>home.generator.header</T>
                    </p>
                    <p>
                        <T>home.generator.description</T>
                    </p>
                    <PronounsCustomGenerator />
                </li>
                <li id="multiple" class="list-group-item">
                    <p class="h5">
                        <Spelling :text="config.pronouns.multiple.name" />
                    </p>
                    <p v-if="config.pronouns.multiple.description" class="small my-1">
                        <Icon v="info-circle" />
                        <LinkedText :text="config.pronouns.multiple.description" />
                    </p>
                    <SimplePronounList :pronouns="config.pronouns.multiple.examples" class="mb-3" />
                    <a v-if="!customiseMultiple" href="#" class="btn btn-outline-primary w-100" @click.prevent="customiseMultiple = true">
                        <Icon v="sliders-h-square" />
                        <T>pronouns.alt.button</T>
                    </a>
                    <div v-else class="card">
                        <div class="card-header">
                            <Icon v="sliders-h-square" />
                            <T>pronouns.alt.button</T><T>quotation.colon</T>
                        </div>
                        <div class="card-body">
                            <div class="card-title">
                                <ul class="list-inline d-inline mb-0">
                                    <template v-for="(pronoun, pronounName) in pronouns">
                                        <li v-if="!pronoun.hidden" class="list-inline-item">
                                            <button
                                                :class="['btn', multiple.includes(pronounName) ? 'btn-primary' : 'btn-outline-primary', 'btn-sm', 'my-1']"
                                                @click="toggleMultiple(pronounName)"
                                            >
                                                <Spelling :text="pronoun.name('')" />
                                            </button>
                                        </li>
                                    </template>
                                </ul>
                            </div>
                        </div>
                        <div v-if="linkMultiple" class="card-footer">
                            <LinkInput :link="linkMultiple" />
                        </div>
                    </div>
                </li>
                <li v-if="config.pronouns.null !== false" id="nameself" class="list-group-item">
                    <p class="h5">
                        <template v-for="(variant, i) in config.pronouns.null.routes" :key="variant">
                            {{ i === 0 ? '' : ' / ' }}
                            <nuxt-link :to="{ name: `pronouns-${variant}` }">
                                <Spelling :text="headerForVariant('null', variant, $translator)" />
                            </nuxt-link>
                        </template>
                        <NormativeBadge />
                    </p>
                    <p class="small my-1">
                        <Icon v="info-circle" />
                        <T>pronouns.null.description</T>
                    </p>
                    <SimplePronounList :pronouns="config.pronouns.null.examples ?? []" class="mb-3" />
                    <PronounsNullGenerator />
                </li>
                <li v-if="config.pronouns.emoji !== false" class="list-group-item">
                    <p class="h5">
                        <Spelling :text="config.pronouns.emoji.description" />
                    </p>
                    <div v-if="config.pronouns.emoji.history" class="small my-1">
                        <Icon v="info-circle" />
                        <LinkedText :text="config.pronouns.emoji.history" />
                    </div>
                    <SimplePronounList :pronouns="config.pronouns.emoji.examples" class="mb-3" />
                    <button
                        v-if="!customiseEmojiPronouns"
                        type="button"
                        class="btn btn-outline-primary w-100"
                        @click.prevent="customiseEmojiPronouns = true"
                    >
                        <Icon v="sliders-h-square" />
                        <T>pronouns.emoji.button</T>
                    </button>
                    <div v-else class="card">
                        <div class="card-header">
                            <Icon v="sliders-h-square" />
                            <T>pronouns.emoji.button</T><T>quotation.colon</T>
                        </div>
                        <div class="card-body">
                            <div class="form-group">
                                <label for="emojiPronounsBase"><T>pronouns.emoji.base</T></label>
                                <input
                                    id="emojiPronounsBase"
                                    v-model="emojiPronounsBase"
                                    class="form-control"
                                >
                            </div>
                        </div>
                        <div v-if="emojiPronounsLink" class="card-footer">
                            <LinkInput :link="emojiPronounsLink" />
                            <div v-if="config.pronouns.generator.disclaimer ?? true" class="alert alert-warning">
                                <Icon v="exclamation-triangle" />
                                <T>pronouns.generated</T>
                            </div>
                        </div>
                    </div>
                </li>
                <li v-if="config.pronouns.mirror" id="mirror" class="list-group-item">
                    <p class="h5">
                        <nuxt-link :to="{ name: 'pronouns-mirror' }">
                            <LinkedText :text="config.pronouns.mirror.name" />
                        </nuxt-link>
                    </p>
                    <p v-if="config.pronouns.mirror.description" class="small my-1">
                        <Icon v="info-circle" />
                        <LinkedText :text="config.pronouns.mirror.description" />
                    </p>
                </li>
                <li v-if="config.pronouns.any" class="list-group-item">
                    <p class="h5">
                        <nuxt-link :to="{ name: 'pronouns-any' }">
                            <T>pronouns.any.header</T>
                        </nuxt-link>
                    </p>
                    <p class="small my-1">
                        <Icon v="info-circle" />
                        <T>pronouns.any.description</T>
                    </p>
                    <ul v-if="Object.keys(pronounLibrary.byKey()).length" class="small">
                        <li>
                            <nuxt-link :to="{ name: 'pronouns-any' }">
                                <T>pronouns.any.short</T>
                            </nuxt-link>
                        </li>
                        <li v-for="(merged, key) in pronounLibrary.byKey()" :key="key">
                            <nuxt-link :to="{ name: 'pronouns-any-group', params: { group: key } }">
                                <Spelling :text="merged.short($translator)" />
                            </nuxt-link>
                        </li>
                    </ul>
                </li>
                <li v-if="config.pronouns.ask" class="list-group-item">
                    <p class="h5">
                        <template v-for="(variant, i) in config.pronouns.ask.routes" :key="variant">
                            {{ i === 0 ? '' : ' / ' }}
                            <nuxt-link :to="{ name: `pronouns-${variant}` }">
                                <Spelling :text="headerForVariant('ask', variant, $translator)" />
                            </nuxt-link>
                        </template>
                    </p>
                    <p class="small my-1">
                        <Icon v="info-circle" />
                        <T>pronouns.ask.description</T>
                    </p>
                </li>
            </ul>
        </section>

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

        <Separator icon="fist-raised" />

        <Mission />

        <Separator icon="heart" />
        <Support />
        <section>
            <Share />
        </section>
    </Page>
</template>

<script lang="ts">
import { useNuxtApp } from 'nuxt/app';
import { defineComponent, ref } from 'vue';
import { pronouns, pronounLibrary } from '~/src/data.ts';
import { headerForVariant } from '~/src/buildPronoun.ts';
import { isEmoji } from '~/src/helpers.ts';
import { mapState } from 'pinia';
import Suggested from '~/data/pronouns/Suggested.vue';
import useConfig from '~/composables/useConfig.ts';
import { useMainStore } from '~/store/index.ts';

export default defineComponent({
    components: { Suggested },
    setup() {
        definePageMeta({
            translatedPaths: (config) => translatedPathByConfigModule(config.pronouns),
        });

        const { $translator: translator } = useNuxtApp();
        const config = useConfig();

        if (!config.pronouns.enabled) {
            throw null;
        }

        return {
            config,

            pronouns,
            pronounLibrary,

            customiseMultiple: ref(false),
            multiple: ref(config.pronouns.multiple ? config.pronouns.multiple.examples[0].split('&') : []),

            customiseEmojiPronouns: false,
            emojiPronounsBase: ref(''),

            glue: ` ${translator.translate('pronouns.or')} `,
        };
    },
    computed: {
        ...mapState(useMainStore, [
            'user',
        ]),
        linkMultiple(): string | null {
            if (!this.multiple.length) {
                return null;
            }

            return this.addSlash(`${this.$config.public.baseUrl + (this.config.pronouns.prefix || '')}/${this.multiple.join('&')}`);
        },
        emojiPronounsLink(): string | null {
            if (!isEmoji(this.emojiPronounsBase)) {
                return null;
            }
            return `${this.$config.public.baseUrl + (this.config.pronouns.prefix || '')}/${this.emojiPronounsBase}`;
        },
    },
    methods: {
        headerForVariant,
        toggleMultiple(name: string): void {
            const index = this.multiple.indexOf(name);
            if (index > -1) {
                this.multiple.splice(index, 1);
            } else {
                this.multiple.push(name);
            }
        },
        addSlash(link: string): string {
            return link + (['*', '\''].includes(link.substr(link.length - 1)) ? '/' : '');
        },
    },
});
</script>

<style lang="scss">
    @import "../assets/variables";

    .form-input {
        text-align: center;
        &.active {
            /*@include alert-variant(
                theme-color-level('primary', $alert-bg-level),
                theme-color-level('primary', $alert-border-level),
                theme-color-level('primary', $alert-color-level)
            );FIXME*/
        }
        &.form-control {
            width: auto;
            display: inline;
        }
        &[size="0"] {
            width: .5rem !important;
        }
    }

    /*@include media-breakpoint-up('md', $grid-breakpoints) {
        .btn-md-lg {
            @include button-size($btn-padding-y-lg, $btn-padding-x-lg, $btn-font-size-lg, $btn-line-height-lg, $btn-border-radius-lg);
        }
    }*/
</style>
