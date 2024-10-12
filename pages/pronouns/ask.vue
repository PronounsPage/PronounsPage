<script setup lang="ts">
definePageMeta({
    translatedPaths: (config) => {
        if (!config.pronouns.enabled || !config.pronouns.ask) {
            return [];
        }
        return withPronounPrefixesWithVariant(config, config.pronouns.ask.routes);
    },
});

const config = useConfig();
if (!config.pronouns.enabled || !config.pronouns.ask) {
    throw new Error('config.pronouns.ask is disabled');
}

const { $translator: translator } = useNuxtApp();
const route = useRoute();
const variant = route.meta.variant;

useSimpleHead({
    title: translator.translate(`pronouns.ask.header.${variant}`),
    description: translator.translate('pronouns.ask.description'),
    banner: `api/banner/${variant}.png`,
}, translator);
</script>

<template>
    <Page v-if="config.pronouns.enabled && config.pronouns.ask">
        <h2>
            <Icon v="tag" />
            <T>pronouns.intro</T><T>quotation.colon</T>
        </h2>

        <section>
            <div class="alert alert-primary">
                <h2 class="text-center mb-0">
                    <strong><T>pronouns.ask.header.{{ variant }}</T></strong>
                </h2>
            </div>
            <div class="alert alert-light">
                <Icon v="info-circle" />
                <T>pronouns.ask.description</T>
            </div>
        </section>

        <section>
            <h2 class="h4">
                <Icon v="file-signature" />
                <T>pronouns.examples.header</T><T>quotation.colon</T>
            </h2>
            <ul>
                <li v-for="(example, i) in $t('pronouns.ask.examples')" :key="i">
                    <LinkedText :text="example" />
                </li>
            </ul>
        </section>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <section>
            <ul class="list-group mt-4">
                <li class="list-group-item">
                    <ul>
                        <li v-for="otherVariant in config.pronouns.ask.routes" :key="otherVariant">
                            <nuxt-link :to="{ name: `pronouns-${otherVariant}` }">
                                <strong><T>pronouns.ask.short.{{ otherVariant }}</T></strong>
                            </nuxt-link>
                        </li>
                    </ul>
                </li>
                <nuxt-link :to="{ name: 'pronouns' }" class="list-group-item list-group-item-action text-center">
                    <Icon v="ellipsis-h-alt" />
                </nuxt-link>
            </ul>
        </section>

        <section>
            <Share :title="`${$t('pronouns.intro')}: ${$t('pronouns.ask.description')}`" />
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
