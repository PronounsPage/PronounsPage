<script setup lang="ts">
import { mergeProps } from 'vue';
import type { VNode } from 'vue';

import useDialogue from '~/composables/useDialogue.ts';
import { useMainStore } from '~/store/index.ts';

const props = defineProps<{
    params?: Record<string, string | number>;
    list?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const store = useMainStore();

const slots = defineSlots<{
    default(): VNode[];
}>();

const key = computed(() => {
    return (slots.default()[0].children as string || '').trim();
});
const modified = computed(() => {
    return store.translationMode && Object.hasOwn(store.translationChanges, key.value);
});
const parts = computed(() => {
    return modified.value
        ? translator.buildMessageFormat(store.translationChanges[key.value]).formatToParts(props.params ?? {})
        : translator.translateToParts(key.value, props.params ?? {});
});
const classes = computed(() => {
    return [store.translationMode ? 't-translation-mode' : '', modified.value ? 't-modified' : ''];
});

const dialogue = useDialogue();
const onClick = async (e: MouseEvent) => {
    if (!store.translationMode) {
        return;
    }

    e.preventDefault();
    e.stopPropagation();

    dialogue.editor(
        key.value,
        modified.value
            ? store.translationChanges[key.value]
            : translator.get(key.value),
    );
};

const attrs = useAttrs();
const render = () => renderMessageParts(
    parts.value,
    mergeProps(attrs, { class: classes.value, onClick }),
    { list: props.list },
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
