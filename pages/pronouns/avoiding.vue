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
    <Page v-if="config.pronouns.enabled && config.pronouns.null && config.pronouns.null.routes">
        <h2>
            <Icon v="tag" />
            <T>pronouns.intro</T><T>quotation.colon</T>
        </h2>

        <section>
            <div class="alert alert-primary">
                <h2 class="text-center mb-0">
                    <strong>
                        {{ clearLinkedText(config.pronouns.null.description) }}
                    </strong>
                </h2>
            </div>
        </section>

        <section>
            <div class="alert alert-light">
                <Icon v="info-circle" />
                <LinkedText :text="config.pronouns.null.history" />
            </div>
        </section>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <Avoiding />

        <PronounGroup :pronouns="config.pronouns.null.routes" />

        <section>
            <Share :title="`${$t('pronouns.intro')}: ${clearLinkedText(config.pronouns.null.description)}`" />
        </section>

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

        <Separator icon="info" />
        <section class="mb-0">
            <h2 class="h4">
                <Icon v="info-circle" />
                <T>home.whatisit</T>
            </h2>
            <T>home.about</T>
            <Homepage align="center" />
        </section>
    </Page>
</template>
