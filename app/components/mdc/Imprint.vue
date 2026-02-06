<script setup lang="ts">
import {DateTime} from "luxon";

const props = defineProps<{
    published: string; // yyyy-mm-dd
    authors: string[];
}>();

const publishedDate = computed(() => {
    return DateTime.fromISO(props.published);
})
</script>

<template>
    <small>{{ publishedDate.toLocaleString(DateTime.DATE_FULL) }} | <template v-for="(author, i) in authors"><nuxt-link v-if="author.startsWith('@')" :to="`/${author}`">{{ author }}</nuxt-link><span v-else>{{ author }}</span><span v-if="i !== authors.length - 1">, </span></template></small>
</template>
