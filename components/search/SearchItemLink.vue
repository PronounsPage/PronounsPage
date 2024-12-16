<script setup lang="ts">
import type { SearchResultLink } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultLink;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="bookmark" />
            <Spelling :text="result.title" />
        </div>
        <Spelling :text="result.content" />
    </nuxt-link>
</template>
