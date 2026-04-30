<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

onMounted(async () => {
    const { $loadScript: loadScript } = useNuxtApp();
    await loadScript('twitter', 'https://platform.twitter.com/widgets.js');
});
</script>

<template>
    <slot></slot>
</template>
