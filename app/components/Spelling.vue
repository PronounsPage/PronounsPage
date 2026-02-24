<script setup lang="ts">
import { h, mergeProps } from 'vue';

import { escapeHtml } from '#shared/helpers.ts';
import { safeInlineMarkdown } from '#shared/simpleMarkdown.ts';
import { useSpellingStore } from '~~/app/store/spelling.ts';

const props = defineProps<{
    text: string | undefined;
    escape?: boolean;
    markdown?: boolean;
    links?: boolean;
}>();

const { handleSpelling } = useSpellingStore();
const { wrapperClass } = storeToRefs(useSpellingStore());

const attrs = useAttrs();

const render = () => {
    let text = props.text ?? '';
    text = text.replace('<script', '');
    if (props.escape) {
        text = escapeHtml(text);
    }
    if (props.markdown) {
        text = safeInlineMarkdown(text, props.links);
    }

    return h('span', mergeProps(attrs, { innerHTML: handleSpelling(text), class: wrapperClass.value }));
};
</script>

<template>
    <render />
</template>
