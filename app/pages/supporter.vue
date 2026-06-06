<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import { PermissionAreas } from '#shared/helpers.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('supporter.header'),
    description: translator.translate('supporter.description')[0],
    banner: `api/banner/zaimki-supporter.png`,
}, translator);
</script>

<template>
    <Page>
        <NotFound v-if="!$isGranted(PermissionAreas.Superuser)" />
        <template v-else>
            <h2>
                <Icon v="gem" />
                <T>supporter.header</T>
            </h2>

            <SupporterWidget />

            <Separator icon="heart" />

            <Mission />
        </template>
    </Page>
</template>
