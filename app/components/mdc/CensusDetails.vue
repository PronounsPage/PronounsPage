<script setup lang="ts">
import _ from 'lodash';

const props = defineProps<{
    groups: Record<string, string>;
    keys?: string[];
    wide?: boolean;
}>();

const visibleGroups = computed(() => {
    if (props.keys === undefined) {
        return props.groups;
    }
    return _.pick(props.groups, props.keys);
});
</script>

<template>
    <div :class="wide ? 'wide-escape' : ''">
        <CensusGroup group="general">
            <MDCSlot unwrap="p" group="general" />
        </CensusGroup>
        <details v-for="(description, group) of visibleGroups" :key="group" class="border mb-3">
            <summary class="bg-light px-2 py-1">
                {{ description }}
            </summary>
            <div class="border-top p-md-3 bg-white">
                <CensusGroup :group>
                    <MDCSlot unwrap="p" :group />
                </CensusGroup>
            </div>
        </details>
    </div>
</template>
