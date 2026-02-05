<script setup lang="ts">
import type { TocLink } from '@nuxtjs/mdc';

defineProps<{
    links: TocLink[];
}>();
</script>

<template>
    <ul>
        <li v-for="link of links" :key="link.id">
            <a :href="`#${link.id}`">{{ link.text }}</a>
            <TableOfContentsLinks v-if="link.children" :links="link.children" />
        </li>
    </ul>
</template>
