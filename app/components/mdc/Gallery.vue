<script setup lang="ts">
import { flattenYamlDict } from '#shared/mdc.ts';
import Columnist from "avris-columnist";

defineProps<{
    images: Record<string, string>;
    labels?: boolean;
}>();

const entries = useTemplateRef<HTMLDivElement>('entries');
onMounted(async () => {
    if (entries.value) {
        const columnist = new Columnist(entries.value);
        columnist.start();
    }
});
</script>

<template>
    <div class="row columnist-wall" ref="entries">
        <div v-for="(alt, src) in flattenYamlDict(images)" :key="src" class="col-6 col-lg-4 columnist-column mb-3">
            <a :href="src" target="_blank" rel="noopener" class="d-block">
                <img :src :alt>
            </a>
            <p v-if="labels" class="small mt-2">
                {{ alt }}
            </p>
        </div>
    </div>
</template>
