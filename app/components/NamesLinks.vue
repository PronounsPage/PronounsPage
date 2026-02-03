<script setup lang="ts">
const config = useConfig();
</script>

<template>
    <ul v-if="config.links.names && config.links.names.length" class="list-unstyled">
        <LinkEntry v-for="link in config.links.names" :key="link.url" :link="link" />
    </ul>
</template>
