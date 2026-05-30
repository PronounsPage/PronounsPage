<script setup lang="ts">
import { useNuxtApp, useRoute } from 'nuxt/app';

import { loadConfig } from '~/src/data.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (config.locale !== '_') {
            return [];
        }
        return ['/logout/:locale'];
    },
});

const route = useRoute();
const locale = route.params.locale as string as LocaleCode;
const { $removeToken } = useNuxtApp();

const localeDescription = locales.find((l) => l.code === locale && l.published);

if (import.meta.client && localeDescription) {
    const config = await loadConfig(locale);
    await $removeToken();
    await navigateTo(`${getUrlForLocale(locale)}/${config.user.route}?token=`, { external: true });
}
</script>

<template>
    <Page>
        <NotFound v-if="!localeDescription" />
        <div v-else class="text-center">
            <Spinner size="5rem" />
        </div>
    </Page>
</template>
