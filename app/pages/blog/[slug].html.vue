<script setup lang="ts">
import { parseMarkdown } from '@nuxtjs/mdc/runtime';

import { useRoute } from '#app';
import useConfig from '~/composables/useConfig.ts';

definePageMeta({
    layout: 'basic',
});

const config = useConfig();

const route = useRoute();
const slug = (route.params.slug) as string;

const { data: ast } = useAsyncData(`blog/${slug}`, async () => {
    const markdown = (await import(`~~/locale/${config.locale}/blog/${slug}.md?raw`)).default;
    return await parseMarkdown(markdown);
});
</script>

<template>
    <NotFound v-if="!ast" />
    <MDCRenderer v-else :body="ast.body" :data="{ ...ast.data, toc: ast.toc }" />
</template>
