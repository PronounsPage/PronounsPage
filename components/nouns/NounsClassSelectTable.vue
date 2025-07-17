<script setup lang="ts">
import { Noun } from '~/src/classes.ts';
import type { NounRawWithLoadedWords } from '~/src/classes.ts';
import { loadNounsData } from '~/src/data.ts';
import { availableGenders, resolveWordsFromClassInstance } from '~/src/nouns.ts';
import type { NounsData, NounClassInstance } from '~/src/nouns.ts';

const props = defineProps<{
    stemValues: Record<string, string>;
}>();

const modelValue = defineModel<keyof Required<NounsData>['classes'] | undefined>();

const config = useConfig();

const nounsData = await loadNounsData();

const nouns = computed((): Noun[] => {
    return withKey(nounsData.classes ?? {})
        .map((nounClass): NounClassInstance => ({ classKey: nounClass.key, stems: props.stemValues }))
        .map((classInstance, i): NounRawWithLoadedWords => ({
            id: `template-${i}`,
            words: resolveWordsFromClassInstance(classInstance, nounsData),
            classInstance,
        }))
        .filter((nounRaw) => Object.keys(nounRaw.words).length > 0)
        .map((nounRaw) => new Noun(config, nounRaw));
});

const edit = ref(modelValue.value === undefined);

const visibleNouns = computed((): Noun[] => {
    if (edit.value || modelValue.value === undefined) {
        return nouns.value;
    }
    return nouns.value.filter((noun) => noun.classInstance!.classKey === modelValue.value);
});

const select = (classKey: keyof Required<NounsData>['classes']) => {
    modelValue.value = classKey;
    edit.value = false;
};
</script>

<template>
    <button v-if="!edit" type="button" class="btn btn-outline-primary" @click="edit = true">
        <Icon v="exchange" />
        <T>nouns.submit.regular.class.change</T>
    </button>
    <Table
        ref="table"
        :data="visibleNouns"
        fixed
        :marked="noun => modelValue === noun.classInstance!.classKey"
        :class="['nouns-table mt-0', config.nouns.nonbinary ? 'nouns-table-nonbinary' : '']"
    >
        <template #header>
            <div v-for="gender in availableGenders(config)" :key="gender" class="d-none d-md-block bold">
                <NounsGenderLabel :gender="gender" />
            </div>
        </template>
        <template #row="{ el: noun }">
            <NounsTableEntry :noun @click="select(noun.classInstance!.classKey)">
                <template #buttons>
                    <ul v-if="edit" class="list-unstyled list-btn-concise">
                        <li>
                            <button
                                type="button"
                                class="btn btn-concise btn-outline-primary btn-sm"
                                @click="select(noun.classInstance!.classKey)"
                            >
                                <Icon v="check" />
                                <span class="btn-label">
                                    <T>nouns.submit.regular.class.apply</T>
                                </span>
                            </button>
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
</template>
