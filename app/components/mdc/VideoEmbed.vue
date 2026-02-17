<script setup lang="ts">
defineProps<{
    source: string;
    title?: string;
}>();
</script>

<template>
    <div style="position: relative;height: 0;padding-bottom: 56.25%;" class="mb-4">
        <iframe
            :src="source"
            :title
            allowfullscreen
            sandbox="allow-same-origin allow-scripts allow-popups"
            style="position: absolute;top: 0; left: 0;width: 100%;height: 100%;border:0;"
        ></iframe>
    </div>
</template>
