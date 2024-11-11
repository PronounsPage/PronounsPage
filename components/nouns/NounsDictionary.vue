<script setup lang="ts">
import type { ComponentExposed } from 'vue-component-type-helpers';

import type Table from '~/components/Table.vue';
import type NounsSubmitForm from '~/components/nouns/NounsSubmitForm.vue';
import { Noun, genders } from '~/src/classes.ts';
import type { NounRaw } from '~/src/classes.ts';
import { buildDict } from '~/src/helpers.ts';

const props = defineProps<{
    load?: boolean;
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();
const filter = useFilterWithCategory();

const dictionarytable = useTemplateRef<ComponentExposed<typeof Table>>('dictionarytable');
watch(filter, () => {
    if (dictionarytable.value) {
        dictionarytable.value.reset();
        dictionarytable.value.focus();
    }
});
const form = useTemplateRef<InstanceType<typeof NounsSubmitForm>>('form');

const nounsAsyncData = useAsyncData(async () => {
    const nounsRaw = await $fetch<NounRaw[]>('/api/nouns');

    return buildDict(function* () {
        const sorted = nounsRaw.sort((a, b) => {
            if (a.approved && !b.approved) {
                return 1;
            }
            if (!a.approved && b.approved) {
                return -1;
            }
            return a.masc.toLowerCase().localeCompare(b.masc.toLowerCase(), config.locale);
        });
        for (const w of sorted) {
            yield [w.id, new Noun(config, w)];
        }
    });
}, {
    immediate: false,
});

const loadNouns = async (): Promise<void> => {
    if (nounsAsyncData.data.value === null) {
        await nounsAsyncData.execute();
    }
};
onMounted(async () => {
    if (props.load) {
        await loadNouns();
    }
});
const reloadNouns = async (): Promise<void> => {
    await nounsAsyncData.execute();
    form.value?.focus(false);
};

const nouns = computed(() => {
    if (nounsAsyncData.status.value !== 'success') {
        return {};
    }
    return nounsAsyncData.data.value!;
});
const visibleNouns = computed(() => {
    return Object.values(nouns.value).filter((n) => n.matches(filter.value));
});

const dialogue = useDialogue();
const edit = (noun: Noun): void => {
    form.value?.edit(noun);
};
const approve = async (noun: Noun): Promise<void> => {
    await dialogue.postWithAlertOnError(`/api/nouns/approve/${noun.id}`);
    if (noun.base) {
        delete nouns.value[noun.base];
    }
    noun.approved = true;
    noun.base = null;
};
const hide = async (noun: Noun): Promise<void> => {
    await dialogue.postWithAlertOnError(`/api/nouns/hide/${noun.id}`);
    noun.approved = false;
};
const remove = async (noun: Noun): Promise<void> => {
    await dialogue.confirm(translator.translate('crud.removeConfirm'), 'danger');

    await dialogue.postWithAlertOnError(`/api/nouns/remove/${noun.id}`);
    delete nouns.value[noun.id];
};

defineExpose({ loadNouns });
</script>

<template>
    <Loading :value="nounsAsyncData.data.value">
        <ModerationSection
            v-model="filter.moderation"
            kind="nouns"
            :moderation-filters="['unapproved', 'no category']"
            :entries="Object.values(nouns)"
        />

        <FilterBar
            v-model="filter.text"
            v-model:category="filter.category"
            :categories="config.nouns.categories"
            submit-button
            @submit-clicked="form?.focus()"
        />

        <Table ref="dictionarytable" :data="visibleNouns" :columns="3" :marked="(el) => !el.approved" fixed>
            <template #header>
                <th v-for="gender in genders" :key="gender" class="text-nowrap">
                    <NounsGenderLabel :gender="gender" />
                </th>
                <th></th>
            </template>

            <template #row="s">
                <template v-if="s">
                    <td>
                        <NounsItem :noun="s.el" gender="masc" />

                        <small v-if="s.el.base && nouns[s.el.base]">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>
                            <Diff switchable>
                                <template #before><NounsItem :noun="nouns[s.el.base]" gender="masc" /></template>
                                <template #after><NounsItem :noun="s.el" gender="masc" /></template>
                            </Diff>
                        </small>
                    </td>
                    <td>
                        <NounsItem :noun="s.el" gender="fem" />

                        <small v-if="s.el.base && nouns[s.el.base]">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>
                            <Diff switchable>
                                <template #before><NounsItem :noun="nouns[s.el.base]" gender="fem" /></template>
                                <template #after><NounsItem :noun="s.el" gender="fem" /></template>
                            </Diff>
                        </small>
                    </td>
                    <td>
                        <NounsItem :noun="s.el" gender="neutr" />

                        <small v-if="s.el.base && nouns[s.el.base]">
                            <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>
                            <Diff switchable>
                                <template #before><NounsItem :noun="nouns[s.el.base]" gender="neutr" /></template>
                                <template #after><NounsItem :noun="s.el" gender="neutr" /></template>
                            </Diff>
                        </small>

                        <div v-if="s.el.sourcesData.length" class="div-three-columns">
                            <p><strong><T>sources.referenced</T><T>quotation.colon</T></strong></p>
                            <ul class="list-unstyled">
                                <li v-for="source in s.el.sourcesData" :key="source.id">
                                    <SourceItem :source="source" />
                                </li>
                            </ul>
                        </div>
                    </td>
                    <td>
                        <ul class="list-unstyled list-btn-concise">
                            <template v-if="$isGranted('nouns')">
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
                                        <T v-if="$isGranted('nouns')">crud.edit</T>
                                        <T v-else>nouns.edit</T>
                                    </span>
                                </button>
                            </li>
                            <li>
                                <a
                                    :href="`/api/nouns/${s.el.id}.png`"
                                    target="_blank"
                                    rel="noopener"
                                    class="btn btn-concise btn-outline-primary btn-sm m-1"
                                >
                                    <Icon v="image" />
                                    <span class="btn-label">
                                        <T>nouns.image</T>
                                    </span>
                                </a>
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

        <template v-if="config.nouns.submit">
            <Separator icon="plus" />

            <div class="px-3">
                <NounsSubmitForm ref="form" @submit="reloadNouns()" />
            </div>
        </template>
    </Loading>
</template>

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

    .div-three-columns {
        width: 300%;
        position: relative;
        left: -200%;
    }
</style>
