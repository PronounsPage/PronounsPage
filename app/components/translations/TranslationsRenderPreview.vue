<script setup lang="ts">
import { parseMessage, visit } from 'messageformat';
import { useNuxtApp } from 'nuxt/app';

const props = defineProps<{
    translationKey: string;
    value: string | string[] | undefined;
    translatable?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const message = computed(() => parseMessage(translator.buildMessageFormatSource(props.value)));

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

const { attrs, parts, error } = useTranslatable(
    () => props.translationKey,
    params,
    props.translatable,
    () => props.value,
);
const renderMessageParts = useMessagePartsRenderer();

const render = () => renderMessageParts(
    parts.value,
    attrs.value,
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
