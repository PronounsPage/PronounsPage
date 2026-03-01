<script setup lang="ts">
import opinions from '#shared/opinions.ts';
import type { Opinion } from '#shared/opinions.ts';

const props = defineProps<{
    custom: Record<string, Opinion> | undefined;
    used: Set<string>;
}>();

const usedPredefinedOpinions = computed((): Record<string, Opinion> => {
    return Object.fromEntries(Object.entries(opinions).filter(([key, _]) => props.used.has(key)));
});

const usedCustomOpinions = computed((): Record<string, Opinion> => {
    return Object.fromEntries(Object.entries(props.custom ?? {}).filter(([key, _]) => props.used.has(key)));
});
</script>

<template>
    <div>
        <ul class="list-inline small text-muted text-center mx-4">
            <li v-for="(opinion, key) in usedPredefinedOpinions" :key="key" class="list-inline-item">
                <Icon :v="opinion.icon" />
                =
                <T>profile.opinion.{{ key }}</T>
            </li>
        </ul>
        <ul v-if="Object.keys(usedCustomOpinions).length > 0" class="list-inline small text-muted text-center mx-4">
            <li class="list-inline-item">
                <T>profile.opinions.custom</T>
            </li>
            <li v-for="(opinion, key) in usedCustomOpinions" :key="key" class="list-inline-item">
                <Icon :v="opinion.icon" />
                =
                {{ opinion.description }}
            </li>
        </ul>
    </div>
</template>
