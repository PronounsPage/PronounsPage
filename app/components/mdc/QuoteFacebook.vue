<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

onMounted(async () => {
    const { $loadScript: loadScript } = useNuxtApp();

    const divElement = document.createElement('div');
    divElement.id = 'fb-root';
    document.body.appendChild(divElement);

    await loadScript('facebook', 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v19.0', 'xwbrn1J4');
});
</script>

<template>
    <slot></slot>
</template>
