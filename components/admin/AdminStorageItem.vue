<script setup lang="ts">
import { formatSize } from '~/src/helpers.ts';

defineProps<{
    chunk: string;
    size: number;
}>();
</script>

<template>
    <div class="py-1 ps-3 d-flex justify-content-between">
        <code>{{ chunk }}</code>
        <span>
            <span class="badge text-bg-info">{{ formatSize(size) }}</span>
        </span>
    </div>
</template>
