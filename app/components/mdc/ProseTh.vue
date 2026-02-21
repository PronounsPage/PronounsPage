<script setup lang="ts">
import { blogSortedTableInjectionKey } from '#shared/injectionKeys.ts';

const sorting = inject(blogSortedTableInjectionKey, []);
</script>

<template>
    <th>
        <slot></slot>
        <Debug :v="sorting" />
    </th>
</template>
