<script setup lang="ts">
import { formatSize } from '~/src/helpers.ts';

type Tree = Map<string, Tree | number>;

defineProps<{
    chunk: string;
    tree: Tree;
}>();

const sumSize = (tree: Tree): number => {
    return [...tree.values()].map((node) => {
        if (node instanceof Map) {
            return sumSize(node);
        }
        return node;
    })
        .reduce((sum, size) => sum + size, 0);
};
</script>

<template>
    <details>
        <summary>
            <span class="py-1 d-inline-flex justify-content-between">
                <code>{{ chunk }}</code>
                <span>
                    <span class="badge text-bg-info">{{ formatSize(sumSize(tree)) }}</span>
                </span>
            </span>
        </summary>
        <div class="ps-2 border-start border-secondary">
            <template v-for="[childChunk, childNode] of tree.entries()" :key="childNode">
                <AdminStorageTree v-if="childNode instanceof Map" :chunk="childChunk" :tree="childNode" />
                <AdminStorageItem v-else :chunk="childChunk" :size="childNode" />
            </template>
        </div>
    </details>
</template>

<style scoped lang="scss">
@import 'assets/variables';

summary > span {
    width: calc(100% - #{$spacer});
}
</style>
