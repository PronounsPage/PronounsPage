<script setup lang="ts">
import type { SearchResultFaq } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultFaq;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="map-marker-question" />
            <Spelling :text="result.title" />
        </div>
        <Spelling :text="result.content" />
    </nuxt-link>
</template>
