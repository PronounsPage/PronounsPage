<script setup lang="ts">
import type { SearchResultInclusive } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultInclusive;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="book-heart" />
            <Spelling :text="result.title" />
        </div>
        <Spelling :text="result.content" />
    </nuxt-link>
</template>
