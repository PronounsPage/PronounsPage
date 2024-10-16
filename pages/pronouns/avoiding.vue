<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';
import { clearLinkedText } from '~/src/helpers.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (!config.pronouns.enabled || !config.pronouns.null || !config.pronouns.null.routes) {
            return [];
        }
        const nullPaths = config.pronouns.null.routes.map((route) => `/${encodeURIComponent(route)}`);
        return withPronounPrefixes(config, nullPaths);
    },
});

const { $translator: translator } = useNuxtApp();
const route = useRoute();
const config = useConfig();

if (!config.pronouns.enabled || !config.pronouns.null) {
    throw new Error('config.pronouns.null is disabled');
}

useSimpleHead({
    title: config.pronouns.null.description,
    description: config.pronouns.null.history,
    banner: `api/banner${route.path.replace(/\/$/, '')}.png`,
}, translator);
</script>

<template>
    <Page v-if="config.pronouns.enabled && config.pronouns.null">
        <h2>
            {{ clearLinkedText(config.pronouns.null.description) }}
        </h2>

        <p>
            <LinkedText :text="config.pronouns.null.history" />
        </p>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <Avoiding />

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />
    </Page>
</template>
