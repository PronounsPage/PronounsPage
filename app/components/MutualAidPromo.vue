<script setup lang="ts">
import type { MutualAidFlyer } from '#shared/mutualAid.ts';
import useConfig from '~/composables/useConfig.ts';

const config = useConfig();

const { data: flyers } = await useFetch<MutualAidFlyer[]>('/api/mutual-aid/current', {
    query: { random: 2 },
    lazy: true,
    server: false,
    transform: (data: MutualAidFlyer[]) => data.map((f) => ({
        ...f,
        link: new URL(f.link as unknown as string),
        expiresAt: new Date(f.expiresAt as unknown as string),
    })),
});
</script>

<template>
    <div v-if="config.mutualAid?.enabled && flyers && flyers.length > 0">
        <Separator icon="hand-holding-heart" />
        <h3>
            <Icon v="hand-holding-heart" />
            <T>mutualAid.header</T>
        </h3>
        <div class="row">
            <div v-for="flyer in flyers" :key="flyer.id" class="col-12 col-lg-6">
                <MutualAidFlyer :flyer="flyer" compact class="small" />
            </div>
        </div>
        <div class="text-center">
            <nuxt-link :to="{ name: 'mutualAid' }" class="btn btn-primary">
                <Icon v="hand-holding-heart" />
                <T>mutualAid.board</T>
            </nuxt-link>
        </div>
    </div>
</template>
