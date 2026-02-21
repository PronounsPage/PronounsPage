<script setup lang="ts">
import { blogSortedTableInjectionKey } from '#shared/injectionKeys.ts';

const props = defineProps<{
    columns: (string | boolean)[];
}>();

provide(blogSortedTableInjectionKey, props.columns);
</script>

<template>
    <slot></slot>
</template>
