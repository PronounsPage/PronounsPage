<script setup lang="ts">
import { parseMarkdown } from '@nuxtjs/mdc/runtime';

import { useNuxtApp, useRoute } from '#app';
import useConfig from '~/composables/useConfig.ts';

definePageMeta({
    layout: 'basic',
});

const config = useConfig();
const { $translator: translator } = useNuxtApp();

const route = useRoute();
const slug = (route.params.slug) as string;

const { data: ast } = useAsyncData(`blog/${slug}`, async () => {
    try {
        const markdown = (await import(`~~/locale/${config.locale}/blog/${slug}.md?raw`)).default;
        return await parseMarkdown(markdown);
    } catch (e) {
        console.error(e);
    }
});

// i suppose this file is just a development helper? adding <title> just for navigating open tabs
const title = computed(() => ast.value?.data.title ?? null);

useSimpleHead({
    title,
}, translator);
</script>

<template>
    <NotFound v-if="!ast" />
    <div v-else class="blog-post">
        <MDCRenderer :body="ast.body" :data="{ ...ast.data, toc: ast.toc }" />
    </div>
</template>

<style lang="scss">
@use "sass:map";
@import "assets/variables";

.blog-post {
    hyphens: auto;
    text-align: justify;

    table {
        text-align: initial;
    }

    h1 {
        text-align: left;
    }

    img {
        max-width: 100%;
    }

    figure {
        width: 100%;
        max-width: 24rem;
        padding: $spacer;
        img {
            width: 100%;
        }
        figcaption {
            margin-top: 0.5 * $spacer;
            font-size: $small-font-size;
        }
    }

    .forms-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(18rem, 3fr));
        grid-gap: $spacer;
        justify-items: center;
        figure {
            padding: 0;
            figcaption {
                font-size: 90%;
            }
        }
    }

    hr {
        border: none;
        border-top: 3px solid $primary;
        opacity: 1;
    }
}

.columnist-wall > .columnist-column {
    transition: margin-top .2s ease-in-out;
}

.spoiler {
    background-color: $primary-bg-subtle;
    color: $primary-bg-subtle;
    padding: map.get($spacers, 1);
    border-radius: $border-radius;
    cursor: pointer;
    transition: color .2s ease-in-out;
    &:hover {
        color: $black;
    }
}
</style>
