<script setup lang="ts">
withDefaults(defineProps<{
    v: string;
    set?: 'l' | 's' | 'b';
}>(), {
    set: 'l',
});
</script>

<template>
    <Icon :v="v" :set="set" />
</template>
