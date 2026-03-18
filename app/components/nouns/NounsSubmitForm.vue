<script setup lang="ts">
import type { Noun } from '#shared/classes.ts';
import { fromUnionEntries, PermissionAreas } from '#shared/helpers.ts';
import { collapseNounWordsInjectionKey } from '#shared/injectionKeys.ts';
import { availableGenders, availableNumeri, filterIrregularWords, resolveDeclensionByCase } from '#shared/nouns.ts';
import type { NounFormValue, NounWords } from '#shared/nouns.ts';
import { loadNounAbbreviations, loadNounsData } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';

const emptyForm = (config: Config): NounFormValue => {
    return {
        words: fromUnionEntries(availableGenders(config).map((gender) => {
            return [gender, {
                singular: !config.nouns.conventions?.enabled ? [{ spelling: '' }] : [],
                plural: config.nouns.pluralsRequired ? [{ spelling: '' }] : [],
            }];
        })),
        classInstance: null,
        categories: [],
        sources: [],
        base: null,
    };
};

const fillMissingVariants = (words: NounWords): NounFormValue['words'] => {
    return fromUnionEntries(availableGenders(config).map((gender) => {
        return [gender, fromUnionEntries(availableNumeri(config).map((numerus) => {
            return [numerus, words[gender]?.[numerus]?.map((word) => {
                let spelling = word.stems.default;
                if (config.nouns.declension?.detect) {
                    const declensionByCase = resolveDeclensionByCase(word, numerus, nounsData);
                    spelling += declensionByCase?.[firstCaseAbbreviation].suffixes[0] ?? '';
                }
                return { spelling };
            }) ?? []];
        }))];
    }));
};

const emit = defineEmits<{
    submit: [];
}>();

provide(collapseNounWordsInjectionKey, false);

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const section = useTemplateRef<HTMLElement>('section');
const templateFilterInput = useTemplateRef<HTMLInputElement>('templateFilterInput');

const form = ref(emptyForm(config));

const submitting = ref(false);
const afterSubmit = ref(false);

const templateBase = ref('');
const templateFilter = ref('');
const templateVisible = ref(false);

const dialogue = useDialogue();
const applyTemplate = async (template: Noun): Promise<void> => {
    if (JSON.stringify(form.value) !== JSON.stringify(emptyForm(config))) {
        await dialogue.confirm(translator.translate('nouns.template.overwrite'));
    }
    form.value = {
        words: fillMissingVariants(template.words),
        classInstance: null,
        categories: form.value.categories ?? [],
        sources: form.value.sources,
        base: form.value.base,
    };
    templateVisible.value = false;
    await nextTick();
    section.value?.scrollIntoView();
};
const submit = async () => {
    submitting.value = true;
    try {
        await dialogue.postWithAlertOnError('/api/nouns/submit', form.value);

        afterSubmit.value = true;
        form.value = emptyForm(config);
        templateVisible.value = false;
        templateBase.value = '';
        focus(false);
        emit('submit');
    } finally {
        submitting.value = false;
    }
};
const edit = (noun: Noun): void => {
    form.value = {
        words: fillMissingVariants(filterIrregularWords(noun.words)),
        classInstance: noun.classInstance,
        categories: noun.categories,
        sources: noun.sources,
        base: noun.id,
    };
    focus();
};
const focus = (editable = true): void => {
    if (editable) {
        afterSubmit.value = false;
    }
    section.value?.scrollIntoView();
};

defineExpose({ edit, focus });

const [nounsData, abbreviations] = await Promise.all([loadNounsData(), loadNounAbbreviations()]);
const firstCaseAbbreviation = Object.keys(nounsData.cases ?? {})[0];
const { data: sourcesKeys } = await useFetch('/api/sources/keys', { lazy: true, default: () => ({}) });
</script>

<template>
    <section v-if="config.nouns.enabled && $user()" ref="section" class="px-md-3 scroll-mt-7">
        <div v-if="afterSubmit" class="alert alert-success text-center">
            <p>
                <T>nouns.submit.thanks</T>
            </p>
            <p>
                <button type="button" class="btn btn-success" @click="focus()">
                    <Icon v="plus" />
                    <T>nouns.submit.another</T>
                </button>
            </p>
        </div>
        <form v-else @submit.prevent="submit">
            <template v-if="config.nouns.conventions?.enabled">
                <h5 class="border mb-0 p-3 bg-light">
                    <Icon v="bars" />
                    <T>nouns.submit.regular.header</T>
                </h5>
                <div class="p-3 border border-top-0 mb-3">
                    <NounsRegularWordsSubform v-model="form.classInstance" />
                </div>
                <h5 class="border mb-0 p-3 bg-light">
                    <Icon v="stream" />
                    <T>nouns.submit.irregular.header</T>
                </h5>
                <div class="p-3 border border-top-0 mb-3">
                    <NounsIrregularWordsSubform v-model="form.words" />
                </div>
            </template>
            <NounsIrregularWordsSubform v-else v-model="form.words" />
            <CategoriesSelector
                v-model="form.categories"
                :label="$t('nouns.categories')"
                :categories="config.nouns.categories"
            />
            <div v-if="$isGranted(PermissionAreas.Sources)" class="form-group">
                <label><strong><T>sources.referenced</T><T>quotation.colon</T></strong></label>
                <ListInput v-model="form.sources">
                    <template #default="{ val: key, update }">
                        <AutocompleteSelect
                            :model-value="key"
                            :options="sourcesKeys"
                            @update:model-value="update"
                        />
                    </template>
                </ListInput>
            </div>
            <div v-if="form.base" class="alert alert-info">
                <Icon v="info-circle" />
                <T>nouns.editing</T>
                <button type="button" class="btn btn-sm float-end" @click="form.base = null">
                    <Icon v="times" />
                </button>
            </div>

            <template v-if="config.nouns.templates?.enabled">
                <button
                    v-if="!templateVisible"
                    type="button"
                    class="btn btn-outline-primary w-100 mb-3"
                    @click="templateVisible = true"
                >
                    <Icon v="copy" />
                    <T>nouns.template.header</T>
                </button>
                <div v-else class="card mb-3">
                    <button type="button" class="card-header btn btn-link" @click="templateVisible = false">
                        <Icon v="copy" />
                        <T>nouns.template.header</T>
                    </button>
                    <div class="card-body">
                        <div class="input-group mb-3 bg-white">
                            <span class="input-group-text">
                                <Icon v="scroll-old" />
                            </span>
                            <input
                                v-model="templateBase"
                                class="form-control form-control-sm border-primary"
                                autofocus
                                :placeholder="$t('nouns.template.root')"
                            >
                            <template v-if="config.nouns.templates.filter">
                                <span class="input-group-text">
                                    <Icon v="filter" />
                                </span>
                                <input
                                    ref="templateFilterInput"
                                    v-model="templateFilter"
                                    class="form-control form-control-sm border-primary"
                                    :placeholder="$t('crud.filterLong')"
                                >
                                <button
                                    v-if="templateFilter"
                                    type="button"
                                    class="btn btn-sm btn-outline-danger"
                                    @click="templateFilter = ''; templateFilterInput?.focus()"
                                >
                                    <Icon v="times" />
                                </button>
                            </template>
                        </div>
                        <NounsTemplatesTable :template-base="templateBase" :filter="templateFilter">
                            <template #buttons="{ template }">
                                <li>
                                    <button
                                        type="button"
                                        class="btn btn-concise btn-outline-primary btn-sm"
                                        :disabled="!templateBase"
                                        @click="applyTemplate(template)"
                                    >
                                        <Icon v="copy" />
                                        <span class="btn-label"><T>nouns.template.apply</T></span>
                                    </button>
                                </li>
                            </template>
                        </NounsTemplatesTable>
                    </div>
                </div>
            </template>

            <button type="submit" class="btn btn-primary w-100" :disabled="submitting">
                <template v-if="submitting">
                    <Icon v="circle-notch fa-spin" />
                </template>
                <template v-else>
                    <Icon v="plus" />
                    <T>nouns.submit.actionLong</T>
                </template>
            </button>
            <p class="small text-muted mt-1">
                <T>nouns.submit.moderation</T>
            </p>
            <ul v-if="Object.keys(abbreviations).length > 0" class="small text-muted">
                <li v-for="(meaning, abbr) in abbreviations" :key="abbr">
                    {{ abbr }} – {{ meaning }}
                </li>
            </ul>
        </form>
    </section>
    <section v-else ref="section" class="text-center">
        <div class="alert alert-info">
            <T>crud.loginRequired</T>
        </div>
    </section>
</template>
