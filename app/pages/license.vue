<script setup lang="ts">
import { useAsyncData, useNuxtApp } from 'nuxt/app';
import { computed } from 'vue';

import parseMarkdown from '#shared/parseMarkdown.ts';
import useSimpleHead from '~~/app/composables/useSimpleHead.ts';

const { $translator: translator } = useNuxtApp();
const { data: license } = useAsyncData('license', async () => {
    const markdown = (await import('../../LICENSE.md')).default;
    return parseMarkdown(markdown, translator);
});
const title = computed(() => license.value?.title ?? null);
const banner = computed(() => license.value?.img ?? null);
const content = computed(() => license.value?.content);

useSimpleHead({
    title,
    banner,
    description: computed(() => license.value?.intro ?? ''),
}, translator);
</script>

<template>
    <Page>
        <div class="blog-post">
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div v-html="content"></div>

            <Separator icon="heart" />
            <Support />

            <section>
                <Share :title="title ?? undefined" />
            </section>
        </div>
    </Page>
</template>
