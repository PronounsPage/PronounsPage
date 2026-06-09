<script setup lang="ts">
import { fetchJson } from '#shared/fetchJson.ts';
import { blogCensusGroupInjectionKey } from '#shared/injectionKeys.ts';

const props = defineProps<{
    filename: string;
    item: string;
    optional?: boolean;
    before?: string;
    after?: string;
}>();

const config = useConfig();

const filename = computed(() => {
    if (!props.filename.includes('%group%')) {
        return props.filename;
    }
    const group = inject(blogCensusGroupInjectionKey, 'general');
    return props.filename.replace('%group%', group);
});

const value = ref<unknown | undefined>();
try {
    value.value = await fetchJson(
        config.locale,
        filename.value,
        props.item.replaceAll('"""', '\''), // ugly escaping
    );
} catch (error) {
    if (!props.optional) {
        throw error;
    }
}
</script>

<template>
    <template v-if="value">
        {{ before }}{{ value }}{{ after }}
    </template>
</template>
