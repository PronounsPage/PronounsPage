<script setup lang="ts">
import { availableGenders, availableNumeri, symbolsByNumeri } from '#shared/nouns.ts';
import type { NounWordRaw, Gender, Numerus } from '#shared/nouns.ts';

const modelValue = defineModel<Record<Gender, Record<Numerus, NounWordRaw[]>>>({ required: true });

const config = useConfig();

const editDeclensions = ref(false);

watch(modelValue, () => {
    editDeclensions.value = !!config.nouns.declension?.enabled && Object.values(modelValue.value)
        .flatMap((wordsOfNumerus) => Object.values(wordsOfNumerus))
        .flatMap((words) => words)
        .some((word) => word.declension);
});

const canRemoveWord = (gender: Gender, numerus: Numerus): boolean => {
    if (config.nouns.conventions?.enabled) {
        return true;
    }
    if (numerus === 'plural' && !config.nouns.pluralsRequired) {
        return true;
    }
    const wordsOfOtherGenderAndSameNumerus = availableGenders(config).filter((otherGender) => {
        return otherGender !== gender && (modelValue.value[otherGender]?.[numerus] ?? []).length > 0;
    });
    if (wordsOfOtherGenderAndSameNumerus.length > 1) {
        return true;
    }
    return (modelValue.value[gender]?.[numerus] ?? []).length > 1;
};
</script>

<template>
    <div v-for="numerus of availableNumeri(config)" :key="numerus" class="row">
        <div v-if="config.nouns.plurals" class="col-12 text-nowrap">
            <label><strong>{{ symbolsByNumeri[numerus] }} <T>nouns.{{ numerus }}</T></strong></label>
        </div>
        <div v-for="gender in availableGenders(config)" :key="gender" class="col-12 col-md-6 my-2">
            <label><strong><NounsGenderLabel :gender="gender" /></strong></label>
            <NounsWordsInput
                v-model="modelValue[gender][numerus]"
                :edit-declensions
                :minitems="canRemoveWord(gender, numerus) ? 0 : 1"
            />
        </div>
    </div>
    <div v-if="config.nouns.declension?.enabled" class="form-check form-switch my-2">
        <label>
            <input v-model="editDeclensions" class="form-check-input" type="checkbox" role="switch">
            <T>nouns.declension.edit</T>
        </label>
    </div>
</template>
