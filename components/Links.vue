<script setup lang="ts">
const config = useConfig();
</script>

<template>
    <section v-if="config.links.enabled && config.links.links.length">
        <h2 class="mb-3">
            <Icon v="bookmark" />
            <T>links.headerLong</T>
        </h2>
        <ul class="list-unstyled">
            <LinkEntry v-for="link in config.links.links" :key="link.url" :link="link" />
        </ul>
    </section>
</template>
