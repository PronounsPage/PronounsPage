<template>
    <Loading :value="entriesAsyncData.data.value">
        <section v-if="$isGranted('terms')" class="px-3">
            <div class="alert alert-info">
                <strong>{{ entriesCountApproved() }}</strong> <T>nouns.approved</T>,
                <strong>{{ entriesCountPending() }}</strong> <T>nouns.pending</T>.
            </div>
        </section>

        <FilterBar
            v-model="filter.text"
            v-model:category="filter.category"
            :categories="categories"
            submit-button
            @submit-clicked="form?.$el.scrollIntoView({ block: 'center' })"
        />

        <Table ref="dictionarytable" :data="visibleEntries" :columns="1" fixed :marked="(el: TermsEntry) => !el.approved">
            <template #header>
                <th class="cell-wide"></th>
                <th></th>
            </template>

            <template #row="s">
                <template v-if="s">
                    <td class="cell-wide">
                        <Term
                            :term="s.el"
                            category-link
                            flags
                            versions
                            :events="year.eventsByTerm[s.el.key]"
                            @filter="setFilter"
                        />

                        <div v-if="s.el.base && entries[s.el.base]" class="small">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>

                            <Diff switchable>
                                <template #before>
                                    <Term :term="entries[s.el.base]" flags />
                                </template>
                                <template #after>
                                    <Term :term="s.el" flags />
                                </template>
                            </Diff>
                        </div>
                    </td>
                    <td>
                        <ul class="list-unstyled list-btn-concise">
                            <template v-if="$isGranted('terms')">
                                <li v-if="s.el.author" class="small">
                                    <nuxt-link :to="`/@${s.el.author}`" class="btn btn-concise btn-outline-dark btn-sm m-1">
                                        <Icon v="user" />
                                        <span class="btn-label">
                                            <T>crud.author</T><T>quotation.colon</T>
                                            @{{ s.el.author }}
                                        </span>
                                    </nuxt-link>
                                </li>
                                <li v-if="!s.el.approved">
                                    <button class="btn btn-concise btn-success btn-sm m-1" @click="approve(s.el)">
                                        <Icon v="check" />
                                        <span class="btn-label"><T>crud.approve</T></span>
                                    </button>
                                </li>
                                <li v-else @click="hide(s.el)">
                                    <button class="btn btn-concise btn-outline-secondary btn-sm m-1">
                                        <Icon v="times" />
                                        <span class="btn-label"><T>crud.hide</T></span>
                                    </button>
                                </li>
                                <li>
                                    <button class="btn btn-concise btn-outline-danger btn-sm m-1" @click="remove(s.el)">
                                        <Icon v="trash" />
                                        <span class="btn-label"><T>crud.remove</T></span>
                                    </button>
                                </li>
                            </template>
                            <li>
                                <button class="btn btn-concise btn-outline-primary btn-sm m-1" @click="edit(s.el)">
                                    <Icon v="pen" />
                                    <span class="btn-label">
                                        <T v-if="$isGranted('terms')">crud.edit</T>
                                        <T v-else>nouns.edit</T>
                                    </span>
                                </button>
                            </li>
                        </ul>
                    </td>
                </template>
            </template>

            <template #empty>
                <Icon v="search" />
                <T>nouns.empty</T>
            </template>
        </Table>

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

        <Separator icon="plus" />

        <div class="px-3">
            <TermsSubmitForm ref="form" />
        </div>
    </Loading>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { Category, TermsEntryRaw } from '../src/classes.ts';
import { TermsEntry } from '../src/classes.ts';
import { buildDict, clearUrl, clearLinkedText } from '../src/helpers.ts';
import { buildCalendar } from '../src/calendar/calendar.ts';
import type TermsSubmitForm from './TermsSubmitForm.vue';
import type Table from './Table.vue';
import useConfig from '../composables/useConfig.ts';
import useDialogue from '../composables/useDialogue.ts';
import useHash from '../composables/useHash.ts';

export default defineComponent({
    props: {
        load: { type: Boolean },
    },
    setup() {
        const { setHash } = useHash();
        const hash = ref('');
        const filter = useFilterWithCategory(hash);

        const dictionarytable = useTemplateRef<InstanceType<typeof Table>>('dictionarytable');
        watch(hash, () => {
            setHash('', hash.value);
            if (dictionarytable.value) {
                dictionarytable.value.reset();
                dictionarytable.value.focus();
            }
        });

        const entriesAsyncData = useAsyncData(async () => {
            const entriesRaw = await $fetch<TermsEntryRaw[]>('/api/terms');

            return buildDict(function* () {
                const sorted = entriesRaw.sort((a, b) => {
                    if (a.approved && !b.approved) {
                        return 1;
                    }
                    if (!a.approved && b.approved) {
                        return -1;
                    }
                    return clearLinkedText(a.term.toLowerCase()).localeCompare(clearLinkedText(b.term.toLowerCase()));
                });
                for (const w of sorted) {
                    yield [w.id, new TermsEntry(w)];
                }
            });
        }, {
            immediate: false,
        });

        return {
            config: useConfig(),
            dialogue: useDialogue(),
            hash,
            filter,
            entriesAsyncData,
            dictionarytable,
            form: useTemplateRef<InstanceType<typeof TermsSubmitForm>>('form'),
        };
    },
    data() {
        return {
            clearUrl,
            year: buildCalendar(this.$config.public.baseUrl).getCurrentYear()!,
        };
    },
    computed: {
        categories(): Category[] {
            return this.config.terminology.categories?.map((category) => ({
                key: category,
                text: category,
            })) ?? [];
        },
        entries(): Record<string, TermsEntry> {
            if (this.entriesAsyncData.status.value !== 'success') {
                return {};
            }
            return this.entriesAsyncData.data.value!;
        },
        visibleEntries(): TermsEntry[] {
            const values = Object.values(this.entries).filter((n) => n.matches(this.filter));
            if (this.filter.text) {
                return values.sort((a, b) => {
                    if (a.key && a.key.toLowerCase() === this.filter.text.toLowerCase()) {
                        return -1;
                    }
                    if (b.key && b.key.toLowerCase() === this.filter.text.toLowerCase()) {
                        return 1;
                    }
                    if (a.term[0].toLowerCase() === this.filter.text.toLowerCase()) {
                        return -1;
                    }
                    if (b.term[0].toLowerCase() === this.filter.text.toLowerCase()) {
                        return 1;
                    }
                    return a.term[0].localeCompare(b.term[0]);
                });
            }
            return values;
        },
    },
    mounted() {
        if (this.load) {
            this.loadEntries();
        }
    },
    methods: {
        async loadEntries(): Promise<void> {
            if (this.entriesAsyncData.data.value !== null) {
                return;
            }
            await this.entriesAsyncData.execute();
        },
        async setFilter(filter: string): Promise<void> {
            this.hash = filter;
            await this.loadEntries();
            if (filter) {
                this.focus();
            }
        },
        focus(): void {
            (this.$el as HTMLElement).focus();
            this.$el.scrollIntoView();
            setTimeout((_) => {
                this.$el.scrollIntoView();
            }, 1000);
        },
        edit(entry: TermsEntry): void {
            this.form?.edit(entry);
        },
        async approve(entry: TermsEntry): Promise<void> {
            await this.dialogue.postWithAlertOnError(`/api/terms/approve/${entry.id}`);
            if (entry.base) {
                delete this.entries[entry.base];
            }
            entry.approved = true;
            entry.base = null;
        },
        async hide(entry: TermsEntry): Promise<void> {
            await this.dialogue.postWithAlertOnError(`/api/terms/hide/${entry.id}`);
            entry.approved = false;
        },
        async remove(entry: TermsEntry): Promise<void> {
            await this.dialogue.confirm(this.$t('crud.removeConfirm'), 'danger');

            await this.dialogue.postWithAlertOnError(`/api/terms/remove/${entry.id}`);
            delete this.entries[entry.id];
        },

        // those must be methods, not computed, because when modified, they don't get updated in the view for some reason
        entriesCountApproved(): number {
            return Object.values(this.entries).filter((n) => n.approved).length;
        },
        entriesCountPending(): number {
            return Object.values(this.entries).filter((n) => !n.approved).length;
        },
    },
});
</script>

<style lang="scss">
    @import "assets/variables";

    tr {
        .hover-show {
            opacity: 0;
        }
        &:hover .hover-show {
            opacity: 1;
        }
    }

    .btn-concise {
        white-space: nowrap;
    }
    @include media-breakpoint-up('md', $grid-breakpoints) {
        .list-btn-concise {
            min-width: 3rem;

            li {
                height: 2.5rem;
            }
        }
        .btn-concise {
            position: absolute;

            .btn-label {
                display: none;
            }

            &:hover .btn-label {
                display: inline;
            }
        }
    }
    @include media-breakpoint-down('md', $grid-breakpoints) {
        .cell-wide {
            min-width: 90vw;
        }
    }

    .flag {
        height: 96px;
    }
</style>
