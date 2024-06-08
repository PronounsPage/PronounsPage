<template>
    <Loading :value="entriesAsyncData.data.value">
        <section v-if="$isGranted('inclusive')" class="px-3">
            <div class="alert alert-info">
                <strong>{{ entriesCountApproved() }}</strong> <T>nouns.approved</T>,
                <strong>{{ entriesCountPending() }}</strong> <T>nouns.pending</T>.
            </div>
        </section>

        <section class="sticky-top">
            <div class="input-group bg-white text-filter">
                <span class="input-group-text">
                    <Icon v="filter" />
                </span>
                <input ref="filter" v-model="filter" class="form-control border-primary" :placeholder="$t('crud.filterLong')">
                <button v-if="filter" class="btn btn-outline-danger" @click="filter = ''; $tRefs.filter?.focus()">
                    <Icon v="times" />
                </button>
                <button class="btn btn-success" @click="$tRefs.form?.$el.scrollIntoView({ block: 'center' })">
                    <Icon v="plus-circle" />
                    <T>nouns.submit.action</T>
                </button>
            </div>
            <div class="btn-group mb-3 d-none d-md-flex bg-white category-filter">
                <button
                    v-for="category in config.inclusive.categories"
                    :class="['btn btn-sm', filter === `:${category}` ? 'btn-primary' : 'btn-outline-primary']"
                    @click="filter = filter === `:${category}` ? '' : `:${category}`"
                >
                    {{ category }}
                </button>
            </div>
        </section>

        <Table ref="dictionarytable" :data="visibleEntries()" :columns="3" :marked="/* @ts-ignore */ (el) => !el.approved" fixed>
            <template #header>
                <th class="text-nowrap">
                    <Icon v="comment-times" />
                    <T>inclusive.insteadOf</T>
                </th>
                <th class="text-nowrap">
                    <Icon v="comment-check" />
                    <T>inclusive.say</T>
                </th>
                <th class="text-nowrap">
                    <Icon v="comment-dots" />
                    <T>inclusive.because</T>
                </th>
                <th></th>
            </template>

            <template #row="s">
                <template v-if="s">
                    <td>
                        <ul>
                            <li v-for="w in s.el.insteadOf" class="text-strike">
                                <LinkedText :text="w" noicons />
                            </li>
                        </ul>

                        <div v-if="s.el.clarification" class="alert alert-warning px-2 py-1 small">
                            <LinkedText :text="s.el.clarification" />
                        </div>

                        <ul class="list-inline">
                            <li v-for="category in s.el.categories" class="list-inline-item">
                                <a :href="`#:${category}`" class="badge bg-primary text-white" @click.prevent="filter = `:${category}`">
                                    {{ category }}
                                </a>
                            </li>
                        </ul>

                        <div v-if="s.el.base && entries[s.el.base]" class="small">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>

                            <Diff switchable>
                                <template #before>
                                    <ul>
                                        <li v-for="w in entries[s.el.base].insteadOf" class="text-strike">
                                            <LinkedText :text="w" noicons />
                                        </li>
                                    </ul>

                                    <ul class="list-inline">
                                        <li v-for="category in entries[s.el.base].categories" class="list-inline-item">
                                            <span class="badge bg-primary text-white">
                                                {{ category }}
                                            </span>
                                        </li>
                                    </ul>
                                </template>
                                <template #after>
                                    <ul>
                                        <li v-for="w in s.el.insteadOf" class="text-strike">
                                            <LinkedText :text="w" noicons />
                                        </li>
                                    </ul>

                                    <ul class="list-inline">
                                        <li v-for="category in s.el.categories" class="list-inline-item">
                                            <span class="badge bg-primary text-white">
                                                {{ category }}
                                            </span>
                                        </li>
                                    </ul>
                                </template>
                            </Diff>
                        </div>
                    </td>
                    <td>
                        <ul>
                            <li v-for="w in s.el.say">
                                <LinkedText :text="w" noicons />
                            </li>
                        </ul>

                        <small v-if="s.el.base && entries[s.el.base]">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>

                            <Diff switchable>
                                <template #before>
                                    <ul>
                                        <li v-for="w in entries[s.el.base].say"><LinkedText :text="w" noicons /></li>
                                    </ul>
                                </template>
                                <template #after>
                                    <ul>
                                        <li v-for="w in s.el.say"><LinkedText :text="w" noicons /></li>
                                    </ul>
                                </template>
                            </Diff>
                        </small>
                    </td>
                    <td>
                        <p v-for="p in s.el.because.split('\n\n')">
                            <LinkedText :text="p" noicons />
                        </p>

                        <ul class="list-unstyled small">
                            <li v-for="link in s.el.links">
                                <a :href="link" target="_blank" rel="noopener">
                                    <Icon v="external-link" />
                                    {{ clearUrl(link) }}
                                </a>
                            </li>
                        </ul>

                        <small v-if="s.el.base && entries[s.el.base]">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>

                            <Diff switchable>
                                <template #before>
                                    <p v-for="p in entries[s.el.base].because.split('\n\n')"><LinkedText :text="p" noicons /></p>

                                    <ul class="list-unstyled small">
                                        <li v-for="link in entries[s.el.base].links">
                                            <a :href="link" target="_blank" rel="noopener">
                                                <Icon v="external-link" />
                                                {{ clearUrl(link) }}
                                            </a>
                                        </li>
                                    </ul>
                                </template>
                                <template #after>
                                    <p v-for="p in s.el.because.split('\n\n')"><LinkedText :text="p" noicons /></p>

                                    <ul class="list-unstyled small">
                                        <li v-for="link in s.el.links">
                                            <a :href="link" target="_blank" rel="noopener">
                                                <Icon v="external-link" />
                                                {{ clearUrl(link) }}
                                            </a>
                                        </li>
                                    </ul>
                                </template>
                            </Diff>
                        </small>
                    </td>
                    <td>
                        <ul class="list-unstyled list-btn-concise">
                            <template v-if="$isGranted('inclusive')">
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
                                        <T v-if="$isGranted('inclusive')">crud.edit</T>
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
            <InclusiveSubmitForm ref="form" />
        </div>
    </Loading>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { InclusiveEntry } from '../src/classes.ts';
import { buildDict, clearUrl, clearLinkedText } from '../src/helpers.ts';
import type { InclusiveEntryRaw } from '../src/classes.ts';
import type InclusiveSubmitForm from './InclusiveSubmitForm.vue';
import type Table from './Table.vue';
import useConfig from '../composables/useConfig.ts';
import useDialogue from '../composables/useDialogue.ts';
import useHash from '../composables/useHash.ts';

interface Data {
    filter: string,
    clearUrl: typeof clearUrl,
}

interface Refs {
    filter: HTMLInputElement | undefined;
    dictionarytable: InstanceType<typeof Table> | undefined;
    form: InstanceType<typeof InclusiveSubmitForm> | undefined;
}

export default defineComponent({
    props: {
        load: { type: Boolean },
    },
    setup() {
        const { setHash } = useHash();

        const entriesAsyncData = useAsyncData(async () => {
            const entriesRaw = await $fetch<InclusiveEntryRaw[]>('/api/inclusive');

            return buildDict(function* () {
                const sorted = entriesRaw.sort((a, b) => {
                    if (a.approved && !b.approved) {
                        return 1;
                    }
                    if (!a.approved && b.approved) {
                        return -1;
                    }
                    return clearLinkedText(a.insteadOf.toLowerCase()).localeCompare(clearLinkedText(b.insteadOf.toLowerCase()));
                });
                for (const w of sorted) {
                    yield [w.id, new InclusiveEntry(w)];
                }
            });
        }, {
            immediate: false,
        });

        return {
            config: useConfig(),
            dialogue: useDialogue(),
            setHash,
            entriesAsyncData,
        };
    },
    data(): Data {
        return {
            filter: '',
            clearUrl,
        };
    },
    computed: {
        $tRefs(): Refs {
            return this.$refs as unknown as Refs;
        },
        entries() {
            if (this.entriesAsyncData.status.value !== 'success') {
                return {};
            }
            return this.entriesAsyncData.data.value!;
        },
    },
    watch: {
        filter() {
            this.setHash('', this.filter);
            if (this.$tRefs.dictionarytable) {
                this.$tRefs.dictionarytable.reset();
                this.$tRefs.dictionarytable.focus();
            }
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
            this.filter = filter;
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
        edit(entry: InclusiveEntry) {
            this.$tRefs.form?.edit(entry);
        },
        async approve(entry: InclusiveEntry): Promise<void> {
            await this.dialogue.postWithAlertOnError(`/api/inclusive/approve/${entry.id}`);
            if (entry.base) {
                delete this.entries[entry.base];
            }
            entry.approved = true;
            entry.base = null;
        },
        async hide(entry: InclusiveEntry): Promise<void> {
            await this.dialogue.postWithAlertOnError(`/api/inclusive/hide/${entry.id}`);
            entry.approved = false;
        },
        async remove(entry: InclusiveEntry): Promise<void> {
            await this.dialogue.confirm(this.$t('crud.removeConfirm'), 'danger');

            await this.dialogue.postWithAlertOnError(`/api/inclusive/remove/${entry.id}`);
            delete this.entries[entry.id];
        },

        // those must be methods, not computed, because when modified, they don't get updated in the view for some reason
        visibleEntries(): InclusiveEntry[] {
            return Object.values(this.entries).filter((n) => n.matches(this.filter));
        },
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

    @include media-breakpoint-up('md', $grid-breakpoints) {
        .text-filter {
            * {
                border-bottom-left-radius: 0;
                border-bottom-right-radius: 0;
            }
        }
    }
    .category-filter {
        margin-top: -1px;
        .btn {
            border-top-left-radius: 0;
            border-top-right-radius: 0;
        }
    }
</style>
