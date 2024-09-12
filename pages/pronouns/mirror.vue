<template>
    <Page>
        <h2>
            {{ clearLinkedText(config.pronouns.mirror.name) }}
        </h2>

        <p>
            <LinkedText :text="config.pronouns.mirror.description" />
        </p>

        <ul>
            <li v-for="example in config.pronouns.mirror.example">
                <LinkedText :text="example" />
            </li>
        </ul>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />
    </Page>
</template>

<script>
import { useNuxtApp } from 'nuxt/app';
import { clearLinkedText } from '~/src/helpers.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

export default {
    setup() {
        definePageMeta({
            translatedPaths: (config) => {
                if (!config.pronouns.enabled || !config.pronouns.mirror) {
                    return [];
                }
                return withPronounPrefixes(config, [`/${encodeURIComponent(config.pronouns.mirror.route)}`]);
            },
        });

        const { $translator: translator } = useNuxtApp();
        const route = useRoute();
        const config = useConfig();
        useSimpleHead({
            title: config.pronouns.mirror.name,
            description: config.pronouns.mirror.description,
            banner: `api/banner${route.path.replace(/\/$/, '')}.png`,
        }, translator);
        return {
            config,
        };
    },
    data() {
        return {
            clearLinkedText,
        };
    },
};
</script>
