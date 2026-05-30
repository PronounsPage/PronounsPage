<script setup lang="ts">
import { useNuxtApp, useRoute } from 'nuxt/app';

import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import { useMainStore } from '~/store/index.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.user),
});

const { $translator: translator, $setToken, $removeToken } = useNuxtApp();
useSimpleHead({
    title: translator.translate('user.headerLong'),
}, translator);

const route = useRoute();
const tokenParam = route.query.token;
if (import.meta.client && typeof tokenParam === 'string') {
    if (tokenParam) {
        await $setToken(tokenParam || null);
    } else {
        $removeToken();
    }
}

const store = useMainStore();
const config = useConfig();

const ssoLoginLink = `${getUrlForLocale('_')}/login/${config.locale}`;
</script>

<template>
    <Page>
        <h2>
            <Icon v="user" />
            <T>user.headerLong</T>
        </h2>

        <Account v-if="$user()" />
        <MfaValidation v-else-if="store.preToken" />
        <a v-else :href="ssoLoginLink" class="btn btn-lg btn-primary d-block">
            <!-- TODO -->
            Log in via pronouns.page
            <br><small class="text-muted">TODO: drop the button, just link directly – but figure out multi-account handling first</small>
        </a>

        <!-- <Separator icon="users"/> -->
        <AccountSwitch class="my-5" helper :minimum-count="$user() ? 0 : 1" />
    </Page>
</template>
