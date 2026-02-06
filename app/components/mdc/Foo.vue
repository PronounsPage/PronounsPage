<script setup lang="ts">
const props = defineProps<{
    group: string;
}>();
</script>

<template>
    <Debug :v="props.group" />
</template>
