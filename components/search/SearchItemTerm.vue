<script setup lang="ts">
import type { SearchResultTerm } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultTerm;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="flag" />
            <Spelling :text="result.title" />
        </div>
        <div class="d-flex">
            <div class="col-2">
                <img
                    v-if="result.image"
                    :src="result.image"
                    class="w-100 pe-2"
                    loading="lazy"
                >
            </div>
            <div class="col">
                <Spelling :text="result.content" />
            </div>
        </div>
    </nuxt-link>
</template>
