<script setup lang="ts">
import { useFetch, useNuxtApp } from 'nuxt/app';

import { MUTUAL_AID_CATEGORIES } from '#shared/mutualAid.ts';
import type { MutualAidFlyer, MutualAidCategory, MutualAidReactionCategory } from '#shared/mutualAid.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    name: 'mutualAid',
    translatedPaths: (config) => translatedPathByConfigModule(config.mutualAid),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('mutualAid.header'),
    description: translator.translateList('mutualAid.description')[0],
    banner: `api/banner/zaimki-mutualAid.png`,
}, translator);

const config = useConfig();

const { data: flyers } = await useFetch('/api/mutual-aid/current', {
    lazy: true,
    transform: (data: MutualAidFlyer[]) => data.map((f) => ({
        ...f,
        link: new URL(f.link as unknown as string), // TODO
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

const { data: myReactionsByFlyer } = await useFetch<Record<string, MutualAidReactionCategory[]>>(
    '/api/mutual-aid/my-reactions',
    { lazy: true, server: false, default: () => ({}) },
);
</script>

<template>
    <Page v-if="config.mutualAid?.enabled" wide>
        <div class="container">
            <CommunityNav />
        </div>

        <h2>
            <Icon v="hand-holding-heart" />
            <T>mutualAid.header</T>
        </h2>

        <section>
            <T>mutualAid.description</T>
        </section>

        <section class="row">
            <div v-for="({ icon }, category) in MUTUAL_AID_CATEGORIES" :key="category" class="col-12 col-lg-4">
                <h3>
                    <Icon :v="icon" />
                    <T>mutualAid.{{ category }}.header</T>
                </h3>
                <p>
                    <T>mutualAid.{{ category }}.description</T>
                </p>
                <MutualAidFlyer
                    v-for="flyer in flyersByCategory[category]"
                    :key="flyer.id"
                    :flyer="flyer"
                    :my-reactions="myReactionsByFlyer[flyer.id] ?? []"
                />
                <p class="text-center">
                    <NuxtLink :to="`/${encodeURIComponent(config.mutualAid!.route)}/submit-${category}`" class="btn btn-primary">
                        <Icon v="plus-circle" />
                        <T>mutualAid.submit.action</T>
                    </NuxtLink>
                </p>
            </div>
        </section>
    </Page>
</template>
