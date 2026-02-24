<script setup lang="ts">
import useDark from '~~/app/composables/useDark.ts';

useDark();
</script>

<template>
    <div>
        <slot></slot>
    </div>
</template>

<style lang="scss">
@page {
    size: A3 portrait;
    margin: 0;
}

body, .page {
    width: 297mm;
    height: 420mm;
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.page {
    padding: 10mm;
}

// Uncomment in dev for visualization
//body {
//    border: 1px solid #ccc;
//    background: white;
//}
</style>
