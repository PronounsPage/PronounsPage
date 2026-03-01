<script setup lang="ts">
import { flattenYamlDict } from '#shared/mdc.ts';

defineProps<{
    images: Record<string, string>;
    labels?: boolean;
}>();
</script>

<template>
    <Columnist :items="Object.entries(flattenYamlDict(images))" :item-key="0">
        <template #default="{ item: [src, alt] }">
            <a :href="src" target="_blank" rel="noopener" class="d-block">
                <img :src :alt>
            </a>
            <p v-if="labels" class="small mt-2">
                {{ alt }}
            </p>
        </template>
    </Columnist>
</template>
