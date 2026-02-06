<script setup lang="ts">
const props = defineProps<{
    src: string;
}>();
</script>

<template>
    <iframe class="graph" :src="`${props.src}.html`" loading="lazy"></iframe>
</template>
