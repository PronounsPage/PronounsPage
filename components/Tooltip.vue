<script setup lang="ts">
defineProps<{
    text: string;
}>();
</script>

<template>
    <Popover
        :title="text"
        :aria-label="text"
        placement="top"
    >
        <slot></slot>
        <template #content>
            {{ text }}
        </template>
    </Popover>
</template>
