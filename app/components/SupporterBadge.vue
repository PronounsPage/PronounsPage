<script setup lang="ts">
defineProps<{
    link?: boolean;
    label?: string | null;
}>();
</script>

<template>
    <nuxt-link
        v-if="link"
        :to="{ name: 'supporter' }"
        class="badge bg-primary-gradient badge-lg text-white"
    >
        <Icon v="gem" />
        <span v-if="label">{{ label }}</span>
        <T v-else>supporter.badge</T>
    </nuxt-link>

    <span
        v-else
        class="badge bg-primary-gradient badge-lg text-white"
    >
        <Icon v="gem" />
        <span v-if="label">{{ label }}</span>
        <T v-else>supporter.badge</T>
    </span>
</template>

<style lang="scss" scoped>
@use 'sass:color';
@import 'assets/variables';

.bg-primary-gradient {
    background: linear-gradient(
        90deg,
        color.adjust($primary, $lightness: -12%),
        $primary,
        color.adjust($primary, $lightness: 14%),
        $primary,
        color.adjust($primary, $lightness: -12%)
    ) !important;
    background-size: 300% 100% !important;
    animation: badge-shimmer 3s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        background-size: 100% 100% !important;
    }
}

@keyframes badge-shimmer {
    0%   { background-position: 100% 50%; }
    50%  { background-position:   0% 50%; }
    100% { background-position: 100% 50%; }
}
</style>
