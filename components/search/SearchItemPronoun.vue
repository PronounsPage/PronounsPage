<script setup lang="ts">
import type { SearchResultPronoun } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultPronoun;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="tags" class="h3" />
            <strong><Spelling :text="result.short" /></strong><small v-if="result.small">/<Spelling :text="result.small" /></small>
        </div>
        <Spelling :text="result.content" />
    </nuxt-link>
</template>
