<script setup lang="ts">
import { filterWordsForConvention, loadWords, Noun } from '#shared/classes.ts';
import type { NounRaw, Filter } from '#shared/classes.ts';
import { PermissionAreas } from '#shared/helpers.ts';
import { collapseNounWordsInjectionKey } from '#shared/injectionKeys.ts';
import { addWordsFromClassInstance, availableGenders, buildNounDeclensionsByFirstCase } from '#shared/nouns.ts';
import type { NounConvention } from '#shared/nouns.ts';
import type NounsSubmitForm from '~/components/nouns/NounsSubmitForm.vue';
import { loadNounsData } from '~/src/data.ts';

const props = defineProps<{
    load?: boolean;
    nounConvention?: WithKey<NounConvention>;
}>();

provide(collapseNounWordsInjectionKey, props.nounConvention === undefined);

const { $translator: translator } = useNuxtApp();
const config = useConfig();
const filter = useFilterWithCategory();

const showSubmitForm = computed(() => props.nounConvention === undefined);

const dictionarytable = useTemplateRef('dictionarytable');
watch(filter, () => {
    if (dictionarytable.value) {
        dictionarytable.value.reset();
        dictionarytable.value.focus();
    }
});
const form = useTemplateRef<InstanceType<typeof NounsSubmitForm>>('form');

const nounsAsyncData = useAsyncData(
    () => props.nounConvention ? `nouns-${props.nounConvention.key}` : 'nouns',
    async () => {
        const declensionsByFirstCase = buildNounDeclensionsByFirstCase(config, nounsData.cases, nounsData.declensions);
        const collator = Intl.Collator(config.locale);
        return Object.fromEntries((await $fetch('/api/nouns', { query: { version: 2 } }))
            .map((nounRaw) => loadWords(nounRaw as NounRaw, config, declensionsByFirstCase))
            .map((nounRaw) => {
                if (!nounRaw.classInstance) {
                    return nounRaw;
                }
                const words = addWordsFromClassInstance(nounRaw.words, nounRaw.classInstance, nounsData);
                return { ...nounRaw, words };
            })
            .map((nounRaw) => filterWordsForConvention(nounRaw, props.nounConvention))
            .filter((nounRaw) => nounRaw !== undefined)
            .map((nounRaw) => new Noun(config, nounRaw))
            .toSorted((a, b) => a.compare(b, collator))
            .map((noun) => [noun.id, noun]));
    },
    {
        immediate: false,
        deep: true,
    },
);

const loadNouns = async (): Promise<void> => {
    if (nounsAsyncData.data.value === undefined) {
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

const nouns = ref<Record<string, Noun>>({});

watch(
    () => nounsAsyncData,
    (newEntriesAsyncData) => {
        nouns.value = newEntriesAsyncData.status.value === 'success'
            ? newEntriesAsyncData.data.value!
            : {};
    },
    { immediate: true, deep: true },
);

const visibleNouns = computed(() => {
    return Object.values(nouns.value).filter((n) => n.matches(filter.value));
});

const moderationFilters = computed((): Filter['moderation'][] => {
    const categories: Filter['moderation'][] = ['unapproved'];
    if (config.nouns.categories && config.nouns.categories.length > 0) {
        categories.push('no category');
    }
    return categories;
});

const dialogue = useDialogue();
const edit = (noun: Noun): void => {
    form.value?.edit(noun);
};
const approve = async (noun: Noun): Promise<void> => {
    await dialogue.postWithAlertOnError(`/api/nouns/approve/${noun.id}`);
    if (noun.base) {
        nouns.value = Object.fromEntries(
            Object.entries(nouns.value).filter(([key]) => key !== noun.base),
        );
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
    nouns.value = Object.fromEntries(
        Object.entries(nouns.value).filter(([key]) => key !== noun.id),
    );
};

defineExpose({ loadNouns });

const nounsData = await loadNounsData();
</script>

<template>
    <Loading :value="nounsAsyncData.data.value">
        <ModerationSection
            v-model="filter.moderation"
            :kind="PermissionAreas.Nouns"
            :moderation-filters="moderationFilters"
            :entries="Object.values(nouns)"
        />

        <FilterBar
            v-model="filter.text"
            v-model:category="filter.category"
            :categories="config.nouns.categories"
            :submit-button="showSubmitForm"
            @submit-clicked="form?.focus()"
        />

        <Table
            ref="dictionarytable"
            :class="['nouns-table', config.nouns.nonbinary ? 'nouns-table-nonbinary' : '']"
            :data="visibleNouns"
            :marked="(el) => !el.approved"
            fixed
        >
            <template #header>
                <div
                    v-for="gender in availableGenders(config)"
                    :key="gender"
                    class="d-none d-md-block bold"
                    role="columnheader"
                >
                    <NounsGenderLabel :gender="gender" />
                </div>
            </template>
            <template #row="{ el: noun }">
                <NounsTableEntry :noun :base="noun.base && nouns[noun.base] ? nouns[noun.base] : undefined">
                    <template #buttons>
                        <ul class="d-flex flex-wrap flex-md-column list-unstyled list-btn-concise mb-0">
                            <template v-if="$isGranted(PermissionAreas.Nouns)">
                                <li v-if="noun.author" class="small">
                                    <nuxt-link
                                        :to="`/@${noun.author}`"
                                        class="btn btn-concise btn-outline-dark btn-sm m-1"
                                    >
                                        <Icon v="user" />
                                        <span class="btn-label">
                                            <T>crud.author</T><T>quotation.colon</T>
                                            @{{ noun.author }}
                                        </span>
                                    </nuxt-link>
                                </li>
                                <li v-if="!noun.approved">
                                    <button
                                        type="button"
                                        class="btn btn-concise btn-success btn-sm m-1"
                                        @click="approve(noun)"
                                    >
                                        <Icon v="check" />
                                        <span class="btn-label"><T>crud.approve</T></span>
                                    </button>
                                </li>
                                <li v-else>
                                    <button
                                        type="button"
                                        class="btn btn-concise btn-outline-secondary btn-sm m-1"
                                        @click="hide(noun)"
                                    >
                                        <Icon v="times" />
                                        <span class="btn-label"><T>crud.hide</T></span>
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="btn btn-concise btn-outline-danger btn-sm m-1"
                                        @click="remove(noun)"
                                    >
                                        <Icon v="trash" />
                                        <span class="btn-label"><T>crud.remove</T></span>
                                    </button>
                                </li>
                            </template>
                            <li v-if="showSubmitForm">
                                <button
                                    type="button"
                                    class="btn btn-concise btn-outline-primary btn-sm m-1"
                                    @click="edit(noun)"
                                >
                                    <Icon v="pen" />
                                    <span class="btn-label">
                                        <T v-if="$isGranted(PermissionAreas.Nouns)">crud.edit</T>
                                        <T v-else>nouns.edit</T>
                                    </span>
                                </button>
                            </li>
                            <li>
                                <a
                                    :href="`/api/nouns/${noun.id}.png`"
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
                    </template>
                </NounsTableEntry>
            </template>

            <template #empty>
                <Icon v="search" />
                <T>nouns.empty</T>
            </template>
        </Table>

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

        <template v-if="config.nouns.submit && showSubmitForm">
            <Separator icon="plus" />

            <NounsSubmitForm ref="form" @submit="reloadNouns()" />
        </template>
    </Loading>
</template>
