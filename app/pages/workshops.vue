<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import useConfig from '~~/app/composables/useConfig.ts';
import useSimpleHead from '~~/app/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.workshops),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('workshops.headerLong'),
    description: translator.translateList('workshops.content')[0],
}, translator);

const config = useConfig();
</script>

<template>
    <Page v-if="config.workshops?.enabled">
        <CommunityNav />

        <h2>
            <Icon v="chalkboard-teacher" />
            <T>workshops.headerLong</T>
        </h2>

        <section>
            <div class="text-center mb-3 mx-3 float-md-end" style="max-width: 480px;">
                <img :src="`/banners/workshops-${config.locale}-full.png`" class="mw-100" alt="">
            </div>

            <T>workshops.content</T>

            <a :href="`mailto:${config.workshops.email}`" target="_blank" class="btn btn-primary w-100">
                <Icon v="envelope" />
                {{ config.workshops.email }}
            </a>
        </section>

        <Separator icon="heart" />

        <Mission />
    </Page>
</template>
