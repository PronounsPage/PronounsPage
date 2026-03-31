<script setup lang="ts">
import { useFetch, useNuxtApp } from 'nuxt/app';

import type { MutualAidFlyer, MutualAidCategory } from '#shared/mutualAid.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.mutualAid),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('mutualAid.header'),
    description: translator.translateList('mutualAid.description')[0],
}, translator);

const config = useConfig();

const SECTION_ICONS = {
    crowdfunding: 'piggy-bank',
    research: 'poll-people',
    bulletin: 'thumbtack',
};

const { data: flyers } = await useFetch('/api/mutual-aid/current', {
    lazy: true,
    transform: (data: MutualAidFlyer[]) => data.map((f) => ({
        ...f,
        link: new URL(f.link as unknown as string),  // TODO
        expiresAt: new Date(f.expiresAt as unknown as string),
    })),
});

const flyersByCategory = computed(() => {
    const result: Partial<Record<MutualAidCategory, MutualAidFlyer[]>> = {};
    for (const flyer of flyers.value ?? []) {
        (result[flyer.category] ??= []).push(flyer);
    }
    return result;
});
</script>

<template>
    <Page v-if="config.mutualAid?.enabled" wide>
        <div class="container">
            <CommunityNav/>
        </div>

        <h2>
            <Icon v="hand-holding-heart" />
            <T>mutualAid.header</T>
        </h2>

        <section>
            <T>mutualAid.description</T>
        </section>

        <section class="row">
            <div v-for="(sectionIcon, section) in SECTION_ICONS" :key="section" class="col-12 col-lg-4">
                <h3>
                    <Icon :v="sectionIcon" />
                    <T>mutualAid.{{ section }}.header</T>
                </h3>
                <p>
                    <T>mutualAid.{{ section }}.description</T>
                </p>
                <MutualAidFlyer v-for="flyer in flyersByCategory[section]" :key="flyer.id" :flyer="flyer" />
                <p class="text-center">
                    <button type="button" class="btn btn-primary">
                        <Icon v="plus-circle" />
                        <T>mutualAid.add.action</T>
                    </button>
                </p>
            </div>
        </section>
    </Page>
</template>
