<script setup lang="ts">
import type { SearchResultBlog } from '~/server/api/search.get.ts';

defineProps<{
    result: SearchResultBlog;
}>();
</script>

<template>
    <nuxt-link :to="result.url" class="text-dark">
        <div class="h3">
            <Icon v="pen-nib" />
            <Spelling :text="result.title" />
        </div>
        <div class="d-flex">
            <div class="col-2">
                <img
                    v-if="result.hero"
                    :src="result.hero.src"
                    :class="['w-100 pe-2', result.hero.class]"
                    :alt="result.hero.alt"
                    loading="lazy"
                >
            </div>
            <div class="col">
                <Spelling :text="result.content" />
                <ul class="list-inline mb-0 small">
                    <li class="list-inline-item small">
                        <Icon v="calendar" />
                        {{ result.date }}
                    </li>
                    <li v-for="author in result.authors" :key="author" class="list-inline-item">
                        <span v-if="author.startsWith('@')" class="badge bg-light text-dark border">
                            <Icon v="collective-logo.svg" class="invertible" />
                            {{ author }}
                        </span>
                        <span v-else class="badge bg-light text-dark border">
                            {{ author }}
                        </span>
                    </li>
                </ul>
            </div>
        </div>
    </nuxt-link>
</template>
