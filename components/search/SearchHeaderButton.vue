<script setup lang="ts">
defineProps<{
    desktop?: boolean;
}>();

const searchDialogue = useTemplateRef('searchDialogue');
</script>

<template>
    <span class="btn btn-sm" v-bind="$attrs" @click="searchDialogue?.open()">
        <Icon v="search" :size="desktop ? 1.6 : 1" />
        <br v-if="desktop">
        <T>search.header</T>
    </span>
    <ClientOnly>
        <Teleport to="#teleports">
            <SearchDialogue ref="searchDialogue" />
        </Teleport>
    </ClientOnly>
</template>
