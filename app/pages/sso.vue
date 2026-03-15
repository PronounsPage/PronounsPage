<script setup lang="ts">
import { useNuxtApp, useRoute } from 'nuxt/app';

import { loadConfig, loadTranslations } from '~/src/data.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import { useMainStore } from '~/store/index.ts';
import baseTranslations from '~~/locale/_base/translations.suml';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (config.locale !== '_') {
            return [];
        }
        return ['/login/:locale'];
    },
});

const route = useRoute();
const locale = route.params.locale as string;
const { $translator, $user } = useNuxtApp();

const localeDescription = locales.find((l) => l.code === locale && l.published);

if (localeDescription) {
    const [config, translations] = await Promise.all([
        loadConfig(locale as LocaleCode),
        loadTranslations(locale as LocaleCode),
    ]);

    $translator.overrideLocale(translations, baseTranslations, config);

    if ($user()) {
        await navigateTo(`${getUrlForLocale(locale as LocaleCode)}/${config.user.route}`, { external: true });
    }
}

const store = useMainStore();
</script>

<template>
    <Page>
        <NotFound v-if="!localeDescription" />
        <NotFound v-else-if="$user()" />
        <MfaValidation v-else-if="store.preToken" />
        <Login v-else />
    </Page>
</template>
