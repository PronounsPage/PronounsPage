<script setup lang="ts">
import type { NounWordRaw } from '#shared/nouns.ts';
import { loadNounsData } from '~/src/data.ts';

defineProps<{
    editDeclensions?: boolean;
}>();

const modelValue = defineModel<NounWordRaw[]>({ required: true });

const config = useConfig();

const nounsData = await loadNounsData();

const prototype: NounWordRaw = {
    spelling: '',
};
</script>

<template>
    <ListInput v-model="modelValue" :prototype>
        <template #default="{ val }">
            <input
                v-model="val.spelling"
                type="text"
                class="form-control"
                required
                :maxlength="36"
            >
            <select
                v-if="config.nouns.conventions?.enabled"
                v-model="val.convention"
                class="form-control"
                :class="val.convention === undefined ? 'text-muted' : ''"
            >
                <option :value="undefined">
                    <T>nouns.conventions.none</T>
                </option>
                <option
                    v-for="(convention, conventionKey) of nounsData.conventions"
                    :key="conventionKey"
                    :value="conventionKey"
                >
                    {{ convention.name }}
                </option>
            </select>
            <select
                v-if="editDeclensions"
                v-model="val.declension"
                class="form-control"
                :class="val.declension === undefined ? 'text-muted' : ''"
            >
                <option :value="undefined">
                    <T>nouns.declension.none</T>
                </option>
                <option
                    v-for="(declension, declensionKey) of nounsData.declensions"
                    :key="declensionKey"
                    :value="declensionKey"
                >
                    {{ declension.name ?? declensionKey }}
                </option>
            </select>
        </template>
    </ListInput>
</template>
