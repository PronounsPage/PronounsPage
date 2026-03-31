<script setup lang="ts">
const props = withDefaults(defineProps<{
    link: string;
    variant?: string;
}>(), {
    variant: 'primary',
});
</script>

<template>
    <section>
        <a :href="props.link" target="_blank" rel="noopener" :class="`btn btn-${props.variant} btn-lg d-block-force`">
            <MDCSlot unwrap="p" />
        </a>
    </section>
</template>
