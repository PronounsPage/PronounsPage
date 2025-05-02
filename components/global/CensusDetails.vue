<script setup lang="ts">
const props = defineProps<{
    groups: Record<string, string>;
    keys?: string[];
    wide?: boolean;
}>();

const visibleGroups = computed(() => {
    if (props.keys === undefined) {
        return props.groups;
    }
    return Object.fromEntries(Object.entries(props.groups).filter(([key]) => props.keys!.includes(key)));
});
</script>

<template>
    <div :class="wide ? 'wide-escape' : ''">
        <MDCSlot unwrap="p" />
        <details v-for="(description, group) of visibleGroups" :key="group" class="border mb-3">
            <summary class="bg-light px-2 py-1">
                {{ description }}
            </summary>
            <div class="border-top p-md-3 bg-white">
                <CensusGroup :group>
                    <MDCSlot unwrap="p" />
                </CensusGroup>
            </div>
        </details>
    </div>
</template>
