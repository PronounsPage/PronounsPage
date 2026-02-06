<script setup lang="ts">
import { blogCensusGroupInjectionKey } from '#shared/injectionKeys.ts';

const props = defineProps<{
    source: string;
}>();

const src = computed(() => {
    if (!props.source) {
        return 'fooo';
    }
    if (!props.source.includes('%group%')) {
        return props.source;
    }
    const group = inject(blogCensusGroupInjectionKey, 'general');
    return props.source.replace('%group%', group);
});
</script>

<template>
    <iframe class="graph" :src="`${src}.html`" loading="lazy"></iframe>
</template>
