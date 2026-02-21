<script setup lang="ts">
defineProps<{
    text: string;
}>();
</script>

<template>
    <span class="spoiler">{{ text }}</span>
</template>
