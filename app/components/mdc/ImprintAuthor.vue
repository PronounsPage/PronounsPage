<script setup lang="ts">
import type { Author } from './Imprint.vue';

import { flattenYamlDict } from '#shared/mdc.ts';

defineProps<{
    author: Author;
}>();
</script>

<template>
    <template v-if="typeof author === 'string'">
        <nuxt-link v-if="author.startsWith('@')" :to="`/${author}`">{{ author }}</nuxt-link>
        <span v-else>{{ author }}</span>
    </template>
    <template v-else>
        <template v-for="(url, display) in flattenYamlDict(author)" :key="url">
            <a :href="url" target="_blank" rel="noopener">{{ display }}</a>
        </template>
    </template>
</template>
