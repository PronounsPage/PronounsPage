<script setup lang="ts">
import type { MarkdownPostData } from '#shared/types/blog.ts';

const props = withDefaults(defineProps<{
    posts: string[] | MarkdownPostData[];
    details?: boolean;
    col?: number;
}>(), {
    col: 4,
});

const config = useConfig();

const { data: postsFull } = useAsyncData(`posts-${JSON.stringify(props.posts)}`, async () => {
    if (!props.posts.length) {
        return [];
    }
    if (typeof props.posts[0] === 'object') {
        // already loaded
        return props.posts as MarkdownPostData[];
    }
    return await $fetch<MarkdownPostData[]>('/api/blog', {
        query: {
            locale: config.locale,
            slugs: props.posts,
        },
    });
}, {
    default: () => [],
});
</script>

<template>
    <Columnist :items="postsFull" item-key="slug" :column-class="`col-12 col-sm-6 col-md-${col} mb-3`">
        <template #default="{ item: post }">
            <BlogEntry :post :details />
        </template>
    </Columnist>
</template>

<style lang="scss" scoped>
    .post-title {
        text-wrap: balance;
    }
</style>
