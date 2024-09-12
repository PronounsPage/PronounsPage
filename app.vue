<script setup lang="ts">
import { useNuxtApp, useRuntimeConfig } from 'nuxt/app';
import { useHead, useSeoMeta } from '@unhead/vue';
import useConfig from '~/composables/useConfig.ts';

const { $translator: translator } = useNuxtApp();
const runtimeConfig = useRuntimeConfig();
const config = useConfig();

const title = translator.translate('title');
const description = translator.translate('description');
const keywords = (translator.translate<string[]>('seo.keywords') || []).join(', ');
const banner = `${runtimeConfig.public.baseUrl}/api/banner/zaimki.png`;
const colour = '#C71585';

useHead({
    htmlAttrs: {
        dir: config.dir || 'ltr',
        lang: config.locale,
    },
    link: [
        { rel: 'icon', sizes: '48x48', href: '/favicon.ico' },
        { rel: 'icon', sizes: 'any', type: 'image/svg', href: '/logo/logo-primary.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon-180x180.png' },
    ],
});

useSeoMeta({
    title,
    charset: 'utf-8',
    description,
    keywords,
    viewport: 'width=device-width, initial-scale=1',
    appleMobileWebAppTitle: title,
    themeColor: colour,

    ogType: 'article',
    ogTitle: title,
    ogDescription: description,
    ogSiteName: title,
    ogImage: banner,

    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterSite: runtimeConfig.public.baseUrl,
    twitterImage: banner,
});
</script>

<template>
    <NuxtPwaManifest />
    <NuxtLoadingIndicator color="#C71585" error-color="#dc3545" />
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>
