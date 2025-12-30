<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import useSimpleHead from '../composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.terminology),
});

const { $translator: translator } = useNuxtApp();

function handleTranslation(translatorParam: typeof translator) {
    const description = translatorParam.translate('terminology.info');
    return {
        title: translatorParam.translate('terminology.headerLong'),
        description: Array.isArray(description) ? description[0] : description,
    };
}

useSimpleHead(handleTranslation(translator), translator);
</script>

<template>
    <Page>
        <CommunityNav />

        <h2>
            <Icon v="flag" />
            <T>terminology.headerLong</T>
        </h2>

        <section>
            <T>terminology.info</T>
            <Share :title="$t('terminology.headerLong')" />
        </section>

        <ModerationRules type="rulesTerminology" emphasise />

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <TermsDictionary load />
    </Page>
</template>
