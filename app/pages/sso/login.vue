<script setup lang="ts">
import { useNuxtApp, useRoute } from 'nuxt/app';

import { loadConfig, loadTranslations } from '~/src/data.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import { useMainStore } from '~/store/index.ts';
import baseTranslations from '~~/locale/_base/translations.suml';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import type { Config } from '~~/locale/config.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (config.locale !== '_') {
            return [];
        }
        return ['/login/:locale'];
    },
});

const route = useRoute();
const locale = route.params.locale as string as LocaleCode;
const { $translator, $user } = useNuxtApp();
const store = useMainStore();

const localeDescription = locales.find((l) => l.code === locale && l.published);

const redirecting = ref<boolean>(false);

const navigateToAccount = async (config: Config) => {
    redirecting.value = true;
    if (!store.token) {
        throw "Invalid call to navigateToAccount";
    }
    const url = new URL(`${getUrlForLocale(locale)}/${config.user.route!}`);
    url.searchParams.set('token', store.token!);
    await navigateTo(url.href, { external: true });
}


if (localeDescription) {
    const [config, translations] = await Promise.all([
        loadConfig(locale as LocaleCode),
        loadTranslations(locale as LocaleCode),
    ]);

    $translator.overrideLocale(translations, baseTranslations, config);

    if ($user()?.authenticated) {
        await navigateToAccount(config);
    }

    watch(() => store.user, async (user) => {
        if (user?.authenticated) {
            await navigateToAccount(config);
        }
    });
}
</script>

<template>
    <Page>
        <div v-if="redirecting" class="text-center">
            <Spinner size="5rem" />
        </div>
        <NotFound v-else-if="!localeDescription" />
        <NotFound v-else-if="$user()?.authenticated" />
        <MfaValidation v-else-if="store.preToken" />
        <Login v-else />
    </Page>
</template>
