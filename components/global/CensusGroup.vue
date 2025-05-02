<script setup lang="ts">
import { blogCensusGroupInjectionKey } from '~/src/injectionKeys.ts';

const props = defineProps<{
    group: string;
}>();

provide(blogCensusGroupInjectionKey, props.group);
</script>

<template>
    <slot></slot>
</template>
