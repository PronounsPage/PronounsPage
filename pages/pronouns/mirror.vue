<script setup lang="ts">
import { clearLinkedText } from '~/src/helpers.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (!config.pronouns.enabled || !config.pronouns.mirror) {
            return [];
        }
        return withPronounPrefixes(config, [`/${encodeURIComponent(config.pronouns.mirror.route)}`]);
    },
});

const config = useConfig();
if (!config.pronouns.enabled || !config.pronouns.mirror) {
    throw new Error('config.pronouns.mirror is disabled');
}

const { $translator: translator } = useNuxtApp();
const route = useRoute();
useSimpleHead({
    title: config.pronouns.mirror.name,
    description: config.pronouns.mirror.description,
    banner: `api/banner${route.path.replace(/\/$/, '')}.png`,
}, translator);
</script>

<template>
    <Page v-if="config.pronouns.enabled && config.pronouns.mirror">
        <h2>
            {{ clearLinkedText(config.pronouns.mirror.name) }}
        </h2>

        <p>
            <LinkedText :text="config.pronouns.mirror.description" />
        </p>

        <ul>
            <li v-for="(example, i) in config.pronouns.mirror.example" :key="i">
                <LinkedText :text="example" />
            </li>
        </ul>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />
    </Page>
</template>
