<script setup lang="ts">
import { useAsyncData, useNuxtApp } from 'nuxt/app';
import { computed } from 'vue';

import { loadParseEnrichMarkdown } from '#shared/mdc.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

const { $translator: translator } = useNuxtApp();

const { data: ast } = useAsyncData('license', async () => {
    return loadParseEnrichMarkdown('~~/LICENSE.md?raw');
});

const title = computed(() => ast.value?.data.title ?? null);
const description = computed(() => ast.value?.data.description ?? null);

useSimpleHead({
    title,
    description,
}, translator);
</script>

<template>
    <Page>
        <div class="blog-post">
            <MDCRenderer :body="ast!.body" />

            <Separator icon="heart" />
            <Support />

            <section>
                <Share :title="title ?? undefined" />
            </section>
        </div>
    </Page>
</template>
