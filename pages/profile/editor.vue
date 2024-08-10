<template>
    <Page v-if="config.profile.editorEnabled">
        <MustLogin v-if="!$user()" />
        <div v-else>
            <!--<AdPlaceholder :phkey="['header', null]" />-->
            <div class="mb-3 d-flex justify-content-between flex-column flex-md-row">
                <h2 class="text-nowrap">
                    <Avatar :user="$user()" />
                    @{{ $user()?.username }}
                </h2>
                <div>
                    <nuxt-link :to="`/@${$user()!.username}`" class="btn btn-outline-primary btn-sm">
                        <Icon v="id-card" />
                        <T>profile.show</T>
                    </nuxt-link>
                </div>
            </div>

            <PersistentForm v-model="formData" uid="profile" :class="[saving ? 'saving' : '']" @submit.prevent="save">
                <TabsNav
                    :tabs="['opinions', 'names', config.pronouns.enabled ? 'pronouns' : undefined, 'description', 'flags', 'links', 'birthday', 'timezone', 'words', 'circle', 'calendar', 'sensitive', $isGranted() ? 'admin' : undefined]"
                    pills
                    showheaders
                    navclass="mb-3 border-bottom-0"
                    anchors
                >
                    <template #admin-header>
                        <Icon v="user-cog" />
                        Team section
                    </template>
                    <template #admin>
                        <p class="small text-muted mb-0">
                            This will be shown on the “Team” page.
                            If you leave it empty, you won't show up there (for this language version).
                            You can use a different display name in different language versions.
                            Please only add yourself here, if you're actually working on <strong>this language version</strong>.
                        </p>

                        <div class="form-group">
                            <label for="teamName">Team page display name:</label>
                            <input v-model="formData.teamName" class="form-control" name="teamName" maxlength="64">
                            <PropagateCheckbox v-if="otherProfiles > 0" field="teamName" :before="beforeChanges.teamName" :after="formData.teamName" @change="propagateChanged" />
                        </div>

                        <hr>

                        <p class="small text-muted mb-0">
                            If you feel that you've contributed to this language version enough to get credited in the footer
                            (not saying how much that is, that's on you to decide 😉),
                            then add your name and areas here (in the local language!).
                            Please only add yourself here, if you're actually working on <strong>this language version</strong>.
                            The team as a whole will be credited in the footer either way.
                        </p>

                        <div class="form-group">
                            <label for="footerName">Footer display name:</label>
                            <input v-model="formData.footerName" class="form-control" name="footerName" maxlength="64">
                            <PropagateCheckbox v-if="otherProfiles > 0" field="footerName" :before="beforeChanges.footerName" :after="formData.footerName" @change="propagateChanged" />
                        </div>

                        <div class="form-group">
                            <label for="footerAreas">Areas responsible for / contributing to:</label>
                            <ListInput v-model="formData.footerAreas" />
                        </div>

                        <template v-if="$te('contact.team.credentials')">
                            <hr>

                            <p class="small text-muted mb-0">
                                This will be displayed on the team page in the "Credentials" section.
                                You might want to put here your full legal name here, but it's not required
                                (you can leave this field empty).
                            </p>

                            <div class="form-group">
                                <label for="credentials">Credentials:</label>
                                <ListInput v-model="formData.credentials" />
                            </div>

                            <div class="form-group">
                                <label for="credentials">Credentials level:</label>
                                <select v-model="formData.credentialsLevel" class="form-select">
                                    <option :value="null"></option>
                                    <option :value="1">
                                        Higher education, but irrelevant field
                                    </option>
                                    <option :value="2">
                                        Bachelor (not completed yet)
                                    </option>
                                    <option :value="3">
                                        Bachelor
                                    </option>
                                    <option :value="4">
                                        Master (not completed yet)
                                    </option>
                                    <option :value="5">
                                        Master
                                    </option>
                                    <option :value="6">
                                        PhD (not completed yet)
                                    </option>
                                    <option :value="7">
                                        PhD
                                    </option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="credentials">Name for credentials:</label>
                                <input v-model="formData.credentialsName" class="form-control" placeholder="(not required)">
                            </div>
                        </template>
                    </template>

                    <template #opinions-header>
                        <Icon v="comment-smile" />
                        <T>profile.opinions.header</T>
                    </template>
                    <template #opinions>
                        <LegendOpinionListInput v-model="defaultOpinions" readonly class="mb-0" />
                        <LegendOpinionListInput v-model="formData.opinions" :maxitems="10" />
                    </template>

                    <template #names-header>
                        <Icon v="signature" />
                        <T>profile.names</T>
                    </template>
                    <template #names>
                        <p v-if="$te('profile.namesInfo')" class="small text-muted">
                            <T>profile.namesInfo</T>
                        </p>
                        <OpinionListInput
                            v-model="formData.names"
                            :prototype="{ value: '', opinion: 'meh', pronunciation: null }"
                            :custom-opinions="formData.opinions"
                            :maxitems="128"
                            :maxlength="config.profile.longNames ? 255 : 32"
                        >
                            <template #additional="s">
                                <PronunciationInput v-model="s.val.pronunciation" />
                            </template>
                        </OpinionListInput>
                        <InlineMarkdownInstructions v-model="formData.markdown" />
                        <PropagateCheckbox v-if="otherProfiles > 0" field="names" :before="beforeChanges.names" :after="formData.names" @change="propagateChanged" />
                    </template>

                    <template #pronouns-header>
                        <Icon v="tags" />
                        <T>profile.pronouns</T>
                    </template>
                    <template #pronouns>
                        <div v-if="$t('profile.pronounsInfo')" class="alert alert-info">
                            <p class="small mb-0">
                                <Icon v="info-circle" />
                                <T>profile.pronounsInfo</T>
                            </p>
                        </div>
                        <OpinionListInput v-model="formData.pronouns" :validation="validatePronoun" :custom-opinions="formData.opinions" :maxitems="128" :maxlength="192" />
                    </template>

                    <template #description-header>
                        <Icon v="comment-edit" />
                        <T>profile.description</T>
                    </template>
                    <template #description>
                        <textarea v-model="formData.description" class="form-control form-control-sm" maxlength="1024" rows="8"></textarea>
                        <InlineMarkdownInstructions v-model="formData.markdown" />
                    </template>

                    <template #flags-header>
                        <Icon v="flag" />
                        <T>profile.flags</T>
                    </template>
                    <template #flags>
                        <p class="small text-muted mb-0">
                            <T>profile.flagsInfo</T>
                        </p>
                        <ButtonList v-slot="s" v-model="formData.flags" :options="allFlagsOptions">
                            <Flag
                                :name="s.desc.split('|')[0]"
                                :alt="s.desc.split('|')[1]"
                                :img="`/flags/${s.v}.png`"
                                :asterisk="allFlags[s.v].asterisk"
                            />
                        </ButtonList>
                        <PropagateCheckbox v-if="otherProfiles > 0" field="flags" :before="beforeChanges.flags" :after="formData.flags" @change="propagateChanged" />

                        <details class="form-group border rounded" :open="formData.customFlags.length > 0">
                            <summary class="px-3 py-2">
                                <T>profile.flagsCustom</T>
                            </summary>
                            <div class="border-top">
                                <CustomFlagsWidget v-model="formData.customFlags" sizes="flag" :maxitems="128" />
                            </div>
                        </details>
                        <PropagateCheckbox v-if="otherProfiles > 0" field="customFlags" :before="beforeChanges.customFlags" :after="formData.customFlags" @change="propagateChanged" />
                        <Answer question="flags" small />
                    </template>

                    <template #links-header>
                        <Icon v="link" />
                        <T>profile.links</T>
                    </template>
                    <template #links>
                        <ListInput v-model="formData.links" :maxitems="128">
                            <template #default="s">
                                <input
                                    v-model="s.val"
                                    type="url"
                                    class="form-control"
                                    required
                                    @keyup="s.update(s.val)"
                                    @paste="$nextTick(() => s.update(s.val))"
                                    @change="s.update(s.val)"
                                >
                            </template>
                            <template #validation="s">
                                <p v-if="s.val && !isValidLink(s.val)" class="small text-danger">
                                    <Icon v="exclamation-triangle" />
                                    <span class="ml-1">{{ $t('crud.validation.invalidLink') }}</span>
                                </p>
                            </template>
                        </ListInput>
                        <PropagateCheckbox v-if="otherProfiles > 0" field="links" :before="beforeChanges.links" :after="formData.links" @change="propagateChanged" />
                        <p class="small text-muted mb-0">
                            <Icon v="ad" />
                            <T>profile.linksRecommended</T>
                            <a
                                v-for="provider in recommendedLinkProviders"
                                :href="provider.homepage"
                                target="_blank"
                                rel="noopener"
                            >
                                <Icon :v="provider.icon" :set="provider.iconSet || 'l'" />
                                {{ provider.name }}
                            </a>
                            <T>profile.linksRecommendedAfter</T>
                            😉
                        </p>
                        <p v-if="$te('profile.linksWarning')" class="small text-muted mt-2 mb-0">
                            <Icon v="exclamation-triangle" />
                            <T>profile.linksWarning</T>
                        </p>
                    </template>

                    <template #birthday-header>
                        <Icon v="birthday-cake" />
                        <T>profile.birthday</T>
                    </template>
                    <template #birthday>
                        <p class="small text-muted">
                            <T>profile.birthdayInfo</T>
                        </p>
                        <div class="input-group mb-3">
                            <datepicker
                                v-model="formData.birthday"
                                inline
                                auto-apply
                                :enable-time-picker="false"
                                :flow="formData.birthday !== null ? [] : ['year', 'month', 'calendar']"
                                :start-date="birthdateRange.max"
                                :min-date="birthdateRange.min"
                                :max-date="birthdateRange.max"
                                prevent-min-max-navigation
                                no-today
                                vertical
                                :dark="isDark"
                                :locale="config.locale"
                            />
                        </div>
                        <PropagateCheckbox v-if="otherProfiles > 0" field="birthday" :before="beforeChanges.birthday" :after="formData.birthday" @change="propagateChanged" />
                        <button v-if="formData.birthday !== null" type="button" class="btn btn-outline-danger btn-sm" @click="formData.birthday = null">
                            <Icon v="times" />
                            <T>crud.remove</T>
                        </button>
                    </template>

                    <template #timezone-header>
                        <Icon v="clock" />
                        <T>profile.timezone.header</T>
                    </template>
                    <template #timezone>
                        <p class="small text-muted">
                            <T>profile.timezone.info</T>
                        </p>
                        <TimezoneSelect v-model="formData.timezone" />
                        <PropagateCheckbox v-if="otherProfiles > 0" field="timezone" :before="beforeChanges.timezone" :after="formData.timezone" @change="propagateChanged" />
                    </template>

                    <template #words-header>
                        <Icon v="scroll-old" />
                        <T>profile.words</T>
                    </template>
                    <template #words>
                        <template v-for="i in [0, 1, 2, 3]">
                            <h4 class="h5">
                                <T>profile.column</T> {{ i + 1 }}
                            </h4>
                            <input v-model="formData.words[i].header" class="form-control form-control-sm mb-2" :placeholder="$t('profile.wordsColumnHeader')" maxlength="36">
                            <OpinionListInput v-model="formData.words[i].values" group="words" :custom-opinions="formData.opinions" :maxitems="128" />
                        </template>
                        <button type="button" class="btn btn-outline-warning btn-sm" @click.prevent="resetWords">
                            <T>profile.editor.defaults</T>
                        </button>
                        <InlineMarkdownInstructions v-model="formData.markdown" />
                    </template>

                    <template #circle-header>
                        <Icon v="heart-circle" />
                        <T>profile.circles.header</T>
                    </template>
                    <template #circle>
                        <p class="small text-muted">
                            <T>profile.circles.info</T>
                        </p>

                        <CircleListInput v-model="formData.circle" :maxitems="16" />

                        <CircleMentions />
                    </template>

                    <template #sensitive-header>
                        <Icon v="engine-warning" />
                        <T>profile.sensitive.header</T>
                    </template>
                    <template #sensitive>
                        <p class="small text-muted">
                            <T>profile.sensitive.info</T>
                        </p>

                        <ListInput v-model="formData.sensitive" :maxlength="64" :maxitems="16" />
                    </template>

                    <template #calendar-header>
                        <Icon v="calendar" />
                        <T>profile.calendar.header</T>
                    </template>
                    <template #calendar>
                        <p class="small text-muted">
                            <T>profile.calendar.info</T>
                        </p>

                        <section class="my-5">
                            <p class="h5">
                                <T>profile.calendar.customEvents.header</T><T>quotation.colon</T>
                            </p>
                            <PersonalEventListInput v-model="formData.customEvents" :maxitems="100" />
                        </section>

                        <section class="my-5">
                            <p class="h5">
                                <T>profile.calendar.publicEvents.header</T><T>quotation.colon</T>
                            </p>
                            <PersonalCalendar
                                :year="year!"
                                :events="formData.events"
                                class="my-3"
                                remove-button
                                :maxitems="100"
                                @delete="(d: string) => formData.events = formData.events.filter(e => e !== d)"
                            />
                            <PropagateCheckbox v-if="otherProfiles > 0" field="events" :before="beforeChanges.events" :after="formData.events" @change="propagateChanged" />
                            <CalendarEventsList :year="year" add-button @add="(e: string) => formData.events.push(e)" />
                        </section>
                    </template>
                </TabsNav>

                <section>
                    <button class="btn btn-primary w-100" type="submit">
                        <Icon v="save" />
                        <T>profile.editor.save</T>
                    </button>
                </section>
            </PersistentForm>
        </div>
        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />
    </Page>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { useFetch, useNuxtApp } from 'nuxt/app';
import datepicker from '@vuepic/vue-datepicker';
import { buildList, isValidLink } from '~/src/helpers.ts';
import { pronouns, pronounLibrary } from '~/src/data.ts';
import { buildPronoun } from '~/src/buildPronoun.ts';
import { buildFlags } from '~/src/flags.ts';
import { birthdateRange, formatDate, parseDate } from '~/src/birthdate.ts';
import opinions from '~/src/opinions.ts';
import { buildCalendar } from '~/src/calendar/calendar.ts';
import type { Config } from '~/locale/config.ts';
import type { Translator } from '~/src/translator.ts';
import type { Pronoun } from '~/src/classes.ts';
import type { Flag } from '~/src/flags.ts';
import type { Opinion } from '~/src/opinions.ts';
import type { OpinionFormValue, Profile, SaveProfilePayload, WordCategory } from '~/src/profile.ts';
import useConfig from '~/composables/useConfig.ts';
import useDark from '~/composables/useDark.ts';
import useDialogue from '~/composables/useDialogue.ts';
import useLinkUtils from '~/composables/useLinkUtils.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { useMainStore } from '~/store/index.ts';

interface ProfileFormData extends Omit<Profile, 'birthday' | 'linksMetadata' | 'verifiedLinks' | 'opinions' |
        'card' | 'cardDark' | 'lastUpdate'> {
    birthday: Date | null;
    opinions: OpinionFormValue[];
}

const defaultWords = (config: Config): WordCategory[] => {
    if (!config.profile.enabled || !config.profile.editorEnabled) {
        return [];
    }
    return config.profile.defaultWords.map(({ header, values }) => {
        return {
            header,
            values: values.map((v) => {
                return { value: v.replace(/"/g, '\''), opinion: 'meh' };
            }),
        };
    });
};

function coerceWords(words: WordCategory[]): WordCategory[] {
    for (let i = 0; i < 4; i++) {
        words[i] = words[i] || {
            header: null,
            values: [],
        };
    }
    return words;
}

function fixArrayObject<T>(arrayObject: Record<string, T> | T[]): T[] {
    return Array.isArray(arrayObject) ? arrayObject : Object.values(arrayObject);
}

const opinionsToForm = (
    opinions: Record<string, Opinion>,
    translator: Translator,
): OpinionFormValue[] => buildList(function*() {
    for (const [key, options] of Object.entries(opinions)) {
        yield {
            key,
            icon: options.icon,
            description: options.description || translator.get(`profile.opinion.${key}`),
            colour: options.colour || '',
            style: options.style || '',
        };
    }
});

const buildProfile = (
    profiles: Record<string, Profile>,
    config: Config,
    translator: Translator,
): ProfileFormData => {
    // card in this locale exists
    for (const locale in profiles) {
        if (!profiles.hasOwnProperty(locale)) {
            continue;
        }
        if (locale === config.locale) {
            const profile = profiles[locale];
            return {
                names: profile.names,
                pronouns: profile.pronouns,
                description: profile.description,
                birthday: parseDate(profile.birthday),
                timezone: profile.timezone,
                links: profile.links,
                flags: profile.flags,
                customFlags: fixArrayObject(profile.customFlags),
                words: coerceWords(profile.words),
                teamName: profile.teamName,
                footerName: profile.footerName,
                footerAreas: profile.footerAreas,
                credentials: profile.credentials,
                credentialsLevel: profile.credentialsLevel,
                credentialsName: profile.credentialsName,
                opinions: opinionsToForm(profile.opinions || {}, translator),
                circle: profile.circle,
                sensitive: profile.sensitive,
                markdown: profile.markdown,
                events: profile.events,
                customEvents: profile.customEvents,
            };
        }
    }

    // card in this locale doesn't exist yet, but we can copy some non-language-specific fields from another card
    for (const locale in profiles) {
        if (!profiles.hasOwnProperty(locale)) {
            continue;
        }
        const profile = profiles[locale];
        return {
            names: profile.names,
            pronouns: [],
            description: '',
            birthday: parseDate(profile.birthday),
            timezone: profile.timezone,
            links: profile.links,
            flags: profile.flags.filter((f) => !f.startsWith('-')),
            customFlags: fixArrayObject(profile.customFlags),
            words: [...defaultWords(config)],
            teamName: profile.teamName,
            footerName: profile.footerName,
            footerAreas: [],
            credentials: [],
            credentialsLevel: null,
            credentialsName: null,
            opinions: opinionsToForm(profile.opinions || {}, translator),
            circle: profile.circle,
            sensitive: [],
            markdown: profile.markdown,
            events: [],
            customEvents: [],
        };
    }

    // no cards in other languages available, start with a fresh one
    return {
        names: [],
        pronouns: [],
        description: '',
        birthday: null,
        timezone: null,
        links: [],
        flags: [],
        customFlags: [],
        words: [...defaultWords(config)],
        teamName: '',
        footerName: '',
        footerAreas: [],
        credentials: [],
        credentialsLevel: null,
        credentialsName: null,
        opinions: [],
        circle: [],
        sensitive: [],
        markdown: false,
        events: [],
        customEvents: [],
    };
};

export default defineComponent({
    components: { datepicker },
    async setup() {
        definePageMeta({
            translatedPaths: (config) => {
                if (!config.profile.enabled || !config.profile.editorEnabled) {
                    return [];
                }
                return ['/editor'];
            },
        });

        const { $translator: translator } = useNuxtApp();

        const config = useConfig();
        const dialogue = useDialogue();
        const store = useMainStore();

        useSimpleHead({
            title: translator.translate('profile.editor.header'),
        }, translator);
        const { isDark } = useDark();
        const { recommendedLinkProviders } = useLinkUtils();

        let profilesData;
        if (store.user) {
            profilesData = (await useFetch<{
                profiles: Record<string, Profile>
            }>(`/api/profile/get/${encodeURIComponent(store.user.username)}`, {
                params: {
                    version: 2,
                    props: 'flags,pronouns,names,age,timezone,links,customFlags,team,opinions,circle',
                    [`lprops[${config.locale}]`]: 'all',
                },
                headers: {
                    authorization: `Bearer ${store.token}`,
                },
            })).data;
        } else {
            profilesData = ref({ profiles: {} });
        }
        const formData = ref(buildProfile(profilesData.value!.profiles, config, translator));
        const otherProfiles = Object.keys(profilesData.value!.profiles)
            .filter((locale) => locale !== config.locale).length;

        return {
            config,
            isDark,
            dialogue,
            recommendedLinkProviders,
            formData,
            beforeChanges: JSON.parse(JSON.stringify(formData.value)),
            otherProfiles,
            birthdateRange: birthdateRange(config),
        };
    },
    data() {
        return {
            saving: false,
            propagate: [] as string[],
            defaultOpinions: opinionsToForm(opinions, this.$translator),
            isValidLink,
            year: buildCalendar(this.$config.public.baseUrl).getCurrentYear(),
        };
    },
    computed: {
        mainPronoun(): Pronoun | null {
            if (!this.config.profile.editorEnabled || !this.config.profile.flags?.defaultPronoun) {
                return null;
            }
            let mainPronoun = buildPronoun(pronouns, this.config.profile.flags?.defaultPronoun, this.config, this.$translator);
            let mainOpinion = -1;
            for (const { value: pronoun, opinion } of this.formData.pronouns) {
                const opinionValue = opinions[opinion]?.value || 0;
                if (opinionValue > mainOpinion) {
                    const p = this.normaliseAndBuildPronoun(pronoun);
                    if (p) {
                        mainPronoun = p;
                        mainOpinion = opinionValue;
                    }
                }
            }

            return mainPronoun;
        },
        allFlags(): Record<string, Flag> {
            return buildFlags(this.config.locale);
        },
        allFlagsOptions(): Record<string, string> {
            const entries = Object.entries(this.allFlags).map(([flagName, flag]) => {
                return [flagName, `${this.$translateForPronoun(flag.display, this.mainPronoun)}|${flag.display}`];
            });
            entries.sort((a, b) => a[1].localeCompare(b[1]));
            return Object.fromEntries(entries);
        },
    },
    mounted() {
        if (process.client && !this.$user()) {
            window.sessionStorage.setItem('after-login', window.location.pathname);
            this.$router.push(`/${this.config.user.route}`);
        }
    },
    methods: {
        async save(): Promise<void> {
            this.saving = true;
            try {
                await this.dialogue.postWithAlertOnError('/api/profile/save', {
                    username: this.$user()!.username,

                    opinions: this.formData.opinions,
                    names: this.formData.names,
                    pronouns: this.formData.pronouns,
                    description: this.formData.description,
                    birthday: formatDate(this.formData.birthday),
                    timezone: this.formData.timezone,
                    links: [...this.formData.links],
                    flags: [...this.formData.flags],
                    customFlags: [...fixArrayObject(this.formData.customFlags)],
                    words: this.formData.words,
                    circle: this.formData.circle,
                    sensitive: this.formData.sensitive,
                    markdown: this.formData.markdown,
                    events: this.formData.events,
                    customEvents: this.formData.customEvents,

                    teamName: this.formData.teamName,
                    footerName: this.formData.footerName,
                    footerAreas: this.formData.footerAreas,
                    credentials: this.formData.credentials,
                    credentialsLevel: this.formData.credentialsLevel,
                    credentialsName: this.formData.credentialsName,

                    propagate: this.propagate,
                } satisfies SaveProfilePayload);
                this.$router.push(`/@${this.$user()!.username}`);
            } finally {
                this.saving = false;
            }
        },
        normalisePronoun(pronoun: string): string | null {
            try {
                return decodeURIComponent(pronoun
                    .toLowerCase()
                    .trim()
                    .replace(new RegExp(`^${this.$config.public.baseUrl}`), '')
                    .replace(new RegExp(`^${this.$config.public.baseUrl.replace(/^https?:\/\//, '')}`), '')
                    .replace(new RegExp('^/'), ''));
            } catch {
                return null;
            }
        },
        normaliseAndBuildPronoun(pronoun: string): Pronoun | null {
            return buildPronoun(pronouns, this.normalisePronoun(pronoun), this.config, this.$translator);
        },
        validatePronoun(pronoun: string): string | null {
            const normalisedPronoun = this.normalisePronoun(pronoun);
            if (!normalisedPronoun) {
                return 'profile.pronounsNotFound';
            }
            return this.validateAnyPronoun(normalisedPronoun) ||
                    this.config.pronouns.null && this.config.pronouns.null.routes && this.config.pronouns.null.routes.includes(normalisedPronoun) ||
                    this.config.pronouns.mirror && this.config.pronouns.mirror.route === normalisedPronoun ||
                    buildPronoun(pronouns, normalisedPronoun, this.config, this.$translator)
                ? null
                : 'profile.pronounsNotFound';
        },
        validateAnyPronoun(pronoun: string): boolean {
            const prefix = `${this.config.pronouns.any}:`;
            return pronoun === this.config.pronouns.any ||
                    pronoun.startsWith(prefix) && !!pronounLibrary.byKey()[pronoun.substring(prefix.length)];
        },
        async resetWords(): Promise<void> {
            await this.dialogue.confirm();

            this.formData.words = [...defaultWords(this.config)];
        },
        propagateChanged(field: string, checked: boolean): void {
            this.propagate = this.propagate.filter((f) => f !== field);
            if (checked) {
                this.propagate.push(field);
            }
        },
    },
});
</script>

<style lang="scss">
@import "assets/variables";
@import '~@vuepic/vue-datepicker/dist/main';

.dp__theme_light, .dp__theme_dark {
    --dp-primary-color: #{$primary};
}
</style>

<style lang="scss" scoped>
    .avatar {
        width: 100%;
        max-width: 5rem;
        max-height: 5rem;
    }
    .saving {
        opacity: .5;
    }
    section.form-group {
        margin-bottom: 5rem;
    }
</style>
