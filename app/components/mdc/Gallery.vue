<script setup lang="ts">
import { flattenYamlDict } from '#shared/mdc.ts';

defineProps<{
    images: Record<string, string>;
    labels?: boolean;
}>();
</script>

<template>
    <div class="row columnist-wall--disabled">
        <div v-for="(alt, src) in flattenYamlDict(images)" :key="src" class="col-6 col-lg-4 columnist-column mb-3">
            <a :href="src" target="_blank" rel="noopener">
                <img :src :alt>
            </a>
            <p v-if="labels" class="small mt-2">
                {{ alt }}
            </p>
        </div>
    </div>
</template>
