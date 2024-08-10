<template>
    <Page>
        <CommunityNav />

        <h2>
            <Icon v="book-heart" />
            <T>inclusive.headerLong</T>
        </h2>

        <section>
            <T>inclusive.info</T>
            <Share :title="$t('inclusive.headerLong')" />
        </section>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

        <InclusiveDictionary ref="inclusivedictionary" load />
    </Page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useNuxtApp } from 'nuxt/app';
import useSimpleHead from '../composables/useSimpleHead.ts';
import type InclusiveDictionary from '../components/InclusiveDictionary.vue';
import useConfig from '../composables/useConfig.ts';
import useHash from '../composables/useHash.ts';

interface Refs {
    inclusivedictionary: InstanceType<typeof InclusiveDictionary> | undefined;
}

export default defineComponent({
    setup() {
        definePageMeta({
            translatedPaths: (config) => translatedPathByConfigModule(config.inclusive),
        });

        const { $translator: translator } = useNuxtApp();
        useSimpleHead({
            title: translator.translate('inclusive.headerLong'),
            description: translator.translate('inclusive.info')[0],
        }, translator);
        const { handleHash } = useHash();
        return {
            config: useConfig(),
            handleHash,
        };
    },
    computed: {
        $tRefs(): Refs {
            return this.$refs as unknown as Refs;
        },
    },
    mounted() {
        this.handleHash(this.config.inclusive.hashNamespace || '', (filter) => {
            this.$tRefs.inclusivedictionary?.setFilter(filter);
        });
    },
});
</script>
