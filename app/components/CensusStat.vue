<script setup lang="ts">
import { useAsyncData } from 'nuxt/app';

import useConfig from '../composables/useConfig.ts';

import { fetchJson } from '#shared/fetchJson.ts';

const props = withDefaults(defineProps<{
    types: string[];
    items: string[];
    colour?: string;
}>(), {
    colour: 'light',
});

const config = useConfig();

const edition = config.census.enabled ? config.census.latestResults : undefined;

interface CensusStatValue {
    type: string;
    item: string;
    percentage: string;
}

const { data: stats } = useAsyncData(`census-${edition}-${props.types.join(',')}-${props.items.join(',')}`, async (): Promise<CensusStatValue[]> => {
    if (!edition) {
        return [];
    }

    const results: CensusStatValue[] = [];
    for (const item of props.items) {
        for (const type of props.types) {
            try {
                results.push({
                    type,
                    item,
                    percentage: await fetchJson(
                        config.locale,
                        `${edition}/general/stats.json`,
                        `${type}.${item}`,
                    ),
                });
            } catch (error) {
                console.error(error);
            }
        }
    }

    return results;
});
</script>

<template>
    <div v-if="edition && stats?.length" :class="`alert alert-${colour}`">
        <div v-for="({ type, item, percentage }) in stats" :key="`${type}-${item}`" class="mb-1">
            <Icon v="user-chart" />
            <T :params="{ item, percentage: `${percentage}%` }">census.stats.{{ type }}</T>
        </div>
        <small><T :params="{ link: `/blog/${edition}`, year: edition!.slice(-4) }">census.stats.source</T></small>
    </div>
</template>
