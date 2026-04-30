<script setup lang="ts">
defineOptions({
    inheritAttrs: false,
});
</script>

<template>
    <img v-if="typeof $attrs.class === 'string' && $attrs.class.includes('no-prose')" v-bind="$attrs" loading="lazy">
    <span v-else class="d-block mb-3 text-center">
        <img class="border" v-bind="$attrs" loading="lazy">
    </span>
</template>
