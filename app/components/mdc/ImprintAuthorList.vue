<script setup lang="ts">
import type { Author } from './Imprint.vue';

defineProps<{
    authors: Author[];
}>();
</script>

<template>
    <span v-for="(author, i) in authors" :key="i"><ImprintAuthor :author /><span v-if="i !== authors.length - 1">, </span></span>
</template>
