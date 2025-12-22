<script setup lang="ts">
import { parseMessage, visit } from 'messageformat';
import type { Model } from 'messageformat';
import { useNuxtApp } from 'nuxt/app';

const props = defineProps<{
    translationKey: string;
    value: string | string[] | undefined;
    translatable?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const message = ref<Model.Message | undefined>();
const error = ref<unknown | undefined>();

watchEffect(() => {
    try {
        message.value = parseMessage(translator.buildMessageFormatSource(props.value));
        error.value = undefined;
    } catch (caughtError) {
        error.value = caughtError;
    }
});

const params = computed(() => {
    if (message.value === undefined) {
        return {};
    }
    const params: Record<string, string> = {};
    visit(message.value, {
        value(value) {
            if (value.type === 'variable') {
                params[value.name] = `{$${value.name}}`;
            }
        },
    });
    return params;
});
</script>

<template>
    <T v-if="!error" :translatable :params :preview-value="value">{{ translationKey }}</T>
    <template v-else>
        {{ value }}
        <div v-if="error" class="alert alert-danger mt-2">
            {{ error }}
        </div>
    </template>
</template>
