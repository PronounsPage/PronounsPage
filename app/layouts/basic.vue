<script setup lang="ts">
const route = useRoute();

useHead(() => {
    if (route.query.background === 'transparent') {
        return {
            bodyAttrs: {
                class: 'transparent',
            },
        };
    }
    return {};
});

const theme = route.query.theme as string | undefined;

const mode = useDark();

// Only set the theme if it is valid, otherwise, disregard the value
if (theme && ['light', 'dark', 'automatic'].includes(theme)) {
    mode.setMode(theme as Mode);
}
</script>

<template>
    <main class="container pt-5 pb-3">
        <slot></slot>
    </main>
</template>
