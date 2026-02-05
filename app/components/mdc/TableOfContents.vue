<script setup lang="ts">
import type { Toc } from '@nuxtjs/mdc';

defineProps<{
    toc: Toc;
}>();
</script>

<template>
    <div class="alert alert-light border">
        <h2 class="h4">
            <Icon v="list" />
            <T>links.blogTOC</T>
        </h2>
        <TableOfContentsLinks class="mb-0" :links="toc.links" />
    </div>
</template>
