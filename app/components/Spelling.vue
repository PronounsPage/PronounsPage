<script setup lang="ts">
import { h } from 'vue';

import useSpelling from '../composables/useSpelling.ts';

import { escapeHtml } from '#shared/helpers.ts';
import { safeInlineMarkdown } from '#shared/simpleMarkdown.ts';

const props = defineProps<{
    text: string | undefined;
    escape?: boolean;
    markdown?: boolean;
}>();

const { handleSpelling } = useSpelling();

const attrs = useAttrs();

const render = () => {
    let text = props.text ?? '';
    text = text.replace('<script', '');
    if (props.escape) {
        text = escapeHtml(text);
    }
    if (props.markdown) {
        text = safeInlineMarkdown(text);
    }

    return h('span', { ...attrs, innerHTML: handleSpelling(text) });
};
</script>

<template>
    <render />
</template>
