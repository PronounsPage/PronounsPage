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

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
    props: {
        text: { required: true, type: String },
    },
});
</script>
