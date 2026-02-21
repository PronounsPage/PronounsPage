<script setup lang="ts">
import Columnist from 'avris-columnist';

withDefaults(defineProps<{
    items: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
    itemKey: string | number;
    columnClass?: string;
}>(), {
    columnClass: 'col-6 col-lg-4 mb-3',
});

const wall = useTemplateRef<HTMLDivElement>('wall');
onMounted(async () => {
    if (wall.value) {
        const columnist = new Columnist(wall.value);
        columnist.start();
    }
});
</script>

<template>
    <div ref="wall" class="row columnist-wall">
        <div v-for="(item, index) in items" :key="item[itemKey]" :class="['columnist-column', columnClass]">
            <slot :item="item" :index="index"></slot>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.columnist-wall > .columnist-column {
    transition: margin-top .2s ease-in-out;
}
</style>
