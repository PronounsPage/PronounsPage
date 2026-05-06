<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.supporter),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('supporter.header'),
    description: translator.translate('supporter.description')[0],
    banner: `api/banner/zaimki-supporter.png`,
}, translator);

const config = useConfig();
</script>

<template>
    <Page v-if="config.supporter?.enabled">
        <h2>
            <Icon v="gem" />
            <T>supporter.header</T>
        </h2>

        <SupporterWidget />

        <Separator icon="heart" />

        <Mission />
    </Page>
</template>
