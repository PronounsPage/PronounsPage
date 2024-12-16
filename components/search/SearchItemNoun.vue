<script setup lang="ts">
import type { SearchResultNoun } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultNoun;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="book" />
            <Spelling :text="result.title" />
        </div>
        <Spelling :text="result.content" />
    </nuxt-link>
</template>
