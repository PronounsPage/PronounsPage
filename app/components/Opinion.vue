<script setup lang="ts">
import type { OpinionWithDescription } from '#shared/opinions.ts';

withDefaults(defineProps<{
    word: string;
    opinion: OpinionWithDescription | undefined;
    link?: unknown;
    escape?: boolean;
    markdown?: boolean;
}>(), {
    escape: true,
});
</script>

<template>
    <span v-if="opinion" :class="[opinion.style, `colour-${opinion.colour}`]">
        <Tooltip :text="opinion.description">
            <Icon :v="opinion.icon" />
        </Tooltip>
        <nuxt-link v-if="link" :to="link" :class="`colour-${opinion.colour || 'default'}`"><Spelling :escape="escape" :text="word" /></nuxt-link>
        <Spelling v-else :escape="escape" :markdown="markdown" :text="word" class="d-inline-block" />
        <slot></slot>
    </span>
</template>

<style lang="scss" scoped>
@use "sass:math";
@import "assets/variables";

.small .fa-fw {
    width: #{math.div($fa-fw-width, $small-font-size)}em;
}
</style>
