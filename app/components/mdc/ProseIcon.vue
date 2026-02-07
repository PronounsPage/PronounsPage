<script setup lang="ts">
const props = withDefaults(defineProps<{
    v: string;
    set?: 'l' | 's' | 'b',
}>(), {
    set: 'l',
});

</script>

<template>
    <Icon :v="props.v" :set="set" />
</template>
