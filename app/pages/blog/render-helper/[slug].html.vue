<script setup lang="ts">
import { useRoute } from '#app';
import { loadParseEnrichMarkdown } from '#shared/mdc.ts';
import useConfig from '~/composables/useConfig.ts';

definePageMeta({
    layout: 'basic',
});

const config = useConfig();

const route = useRoute();
const slug = (route.params.slug) as string;

const { data: ast } = useAsyncData(`blog/${slug}`, async () => {
    return loadParseEnrichMarkdown(`~~/locale/${config.locale}/blog/${slug}.md`);
});
</script>

<template>
    <NotFound v-if="!ast" />
    <div v-else class="blog-post">
        <MDCRenderer :body="ast.body" :data="{ ...ast.data, toc: ast.toc }" />
    </div>
</template>
