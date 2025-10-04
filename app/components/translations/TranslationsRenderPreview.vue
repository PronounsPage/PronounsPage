<script setup lang="ts">
import { parseMessage, visit } from 'messageformat';
import type { MessagePart } from 'messageformat';
import { useNuxtApp } from 'nuxt/app';

import renderMessageParts from '~/utils/renderMessageParts.ts';

const props = defineProps<{
    value: string | string[] | undefined;
}>();

const { $translator: translator } = useNuxtApp();

const message = computed(() => {
    if (props.value === undefined) {
        return;
    }
    if (Array.isArray(props.value)) {
        return parseMessage(props.value.map((item) => `{#item}${item}{/item}`).join(''));
    }
    return parseMessage(props.value);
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

const parts = ref<MessagePart<never>[]>([]);
const error = ref<unknown | undefined>();

watchEffect(() => {
    try {
        parts.value = translator.buildMessageFormat(props.value).formatToParts(params.value);
        error.value = undefined;
    } catch (caughtError) {
        parts.value = [];
        error.value = caughtError;
    }
});

const render = () => renderMessageParts(
    parts.value,
    {},
    { preview: true },
);
</script>

<template>
    <template v-if="error">
        {{ value }}
    </template>
    <render v-else />
    <div v-if="error" class="alert alert-danger mt-2">
        {{ error }}
    </div>
</template>
