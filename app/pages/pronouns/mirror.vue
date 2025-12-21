<script setup lang="ts">
import { shortForVariant } from '#shared/buildPronoun.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (!config.pronouns.enabled || !config.pronouns.mirror) {
            return [];
        }
        return withPronounPrefixesWithVariant(config, config.pronouns.mirror.routes);
    },
});

const config = useConfig();
if (!config.pronouns.enabled || !config.pronouns.mirror) {
    throw new Error('config.pronouns.mirror is disabled');
}

const { $translator: translator } = useNuxtApp();
const route = useRoute();
const variant = route.meta.variant as string;

useSimpleHead({
    title: `${translator.translate('pronouns.intro')}: ${shortForVariant('mirror', variant, translator)}`,
    description: translator.translate('pronouns.mirror.description'),
    banner: `api/banner${route.path.replace(/\/$/, '')}.png`,
}, translator);
</script>

<template>
    <Page v-if="config.pronouns.enabled && config.pronouns.mirror">
        <h2>
            <Icon v="tag" />
            <T>pronouns.intro</T><T>quotation.colon</T>
        </h2>

        <section>
            <div class="alert alert-primary">
                <h2 class="text-center mb-0">
                    <strong><Spelling :text="shortForVariant('mirror', variant, translator)" /></strong>
                </h2>
            </div>
        </section>

        <section>
            <h2 class="h4">
                <Icon v="file-signature" />
                <T>pronouns.examples.header</T><T>quotation.colon</T>
            </h2>
            <ul>
                <T list>pronouns.mirror.example</T>
            </ul>
        </section>

        <section>
            <div class="alert alert-light">
                <Icon v="info-circle" />
                <T>pronouns.mirror.description</T>
            </div>
        </section>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <PronounGroup :pronouns="config.pronouns.mirror.routes" />

        <section>
            <Share :title="`${$t('pronouns.intro')}: ${shortForVariant('mirror', variant, translator)}`" />
        </section>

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
