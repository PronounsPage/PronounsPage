<script setup lang="ts">
import { addSlash } from '#shared/helpers.ts';
import { addPronounInjectionKey } from '#shared/injectionKeys.ts';

const props = defineProps<{
    path: string;
}>();

const addPronoun = inject(addPronounInjectionKey, undefined);

const config = useConfig();

const link = computed(() => {
    return addSlash(`${config.pronouns.prefix || ''}/${props.path.replaceAll(/[^\w`&/|,:]+/g, encodeURIComponent)}`);
});
</script>

<template>
    <nuxt-link v-if="addPronoun === undefined" :to="link">
        <slot></slot>
    </nuxt-link>
    <template v-else>
        <button type="button" class="btn p-0 text-primary fa-hover" @click="addPronoun(path)">
            <slot></slot>
            <Icon v="plus-circle" class="small text-success" />
        </button>
    </template>
</template>
