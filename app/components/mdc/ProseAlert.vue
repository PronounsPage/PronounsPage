<script setup lang="ts">
withDefaults(defineProps<{
    variant?: 'success' | 'warning' | 'danger' | 'info';
}>(), {
    variant: 'warning',
});
</script>

<template>
    <div :class="`alert alert-${variant}`">
        <slot></slot>
    </div>
</template>

<!-- TODO scoped doesn't seem to work with MDC? -->
<style lang="scss">
.alert > p:last-child {
    margin-bottom: 0;
}
</style>
