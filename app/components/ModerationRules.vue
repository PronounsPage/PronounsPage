<script setup lang="ts">
import type { InternalApi } from 'nitropack/types';
import { useFetch } from 'nuxt/app';

import { PermissionAreas } from '#shared/helpers.ts';

const props = withDefaults(defineProps<{
    type: keyof InternalApi['/api/admin/moderation']['get'];
    label?: string;
    emphasise?: boolean;
}>(), {
    label: 'Moderation rules',
});

const { $isGranted: isGranted } = useNuxtApp();

const { data: moderation } = await useFetch('/api/admin/moderation', {
    key: `moderation-${props.type}`,
    immediate: isGranted(PermissionAreas.Panel),
    server: false,
    lazy: true,
    pick: [props.type],
});
</script>

<template>
    <details v-if="moderation" class="border mb-3">
        <summary :class="[emphasise ? 'bg-warning' : 'bg-light', 'p-3']">
            <h4 class="h5 d-inline">
                {{ label }}
            </h4>
        </summary>
        <div class="border-top p-3">
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div v-if="typeof moderation[type] === 'string'" v-html="moderation[type]"></div>
            <ul v-else>
                <li v-for="k in moderation[type]" :key="k">
                    <code>{{ k }}</code>
                </li>
            </ul>
        </div>
    </details>
</template>
