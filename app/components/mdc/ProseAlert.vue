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

<style lang="scss">
.alert > p:last-child {
    margin-bottom: 0;
}
</style>
