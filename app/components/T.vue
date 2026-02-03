<script setup lang="ts">
import { mergeProps } from 'vue';
import type { VNode } from 'vue';

const props = withDefaults(defineProps<{
    params?: Record<string, string | number>;
    list?: boolean;
    translatable?: boolean;
    previewValue?: string | string[];
}>(), {
    translatable: true,
});

const slots = defineSlots<{
    default(): VNode[];
}>();

const key = computed(() => {
    return (slots.default()[0].children as string || '').trim();
});

const { attrs: attrsForTranslatable, parts } = useTranslatable(
    key,
    () => props.params ?? {},
    () => props.translatable,
    () => props.previewValue,
);
const renderMessageParts = useMessagePartsRenderer();

const attrs = useAttrs();
const render = () => renderMessageParts(
    parts.value,
    mergeProps(attrs, attrsForTranslatable.value),
    { list: props.list, preview: props.previewValue !== undefined },
);
</script>

<template>
    <render />
</template>

<style lang="scss">
@import "~/assets/variables";

.t-translation-mode {
    border: 1px solid rgba($primary, 50%);
    cursor: alias;
    &:hover {
        border: 1px solid $primary;
    }
}

.t-modified {
    background-color: rgba($primary, 30%);
}
</style>
