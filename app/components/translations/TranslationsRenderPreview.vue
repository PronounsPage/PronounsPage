<script setup lang="ts">
import { parseMessage, visit } from 'messageformat';
import type { Model } from 'messageformat';
import { useNuxtApp } from 'nuxt/app';

const props = defineProps<{
    translationKey: string;
    value: string | string[] | undefined;
    translatable?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const message = ref<Model.Message | undefined>();
const error = ref<unknown | undefined>();

watchEffect(() => {
    try {
        message.value = parseMessage(translator.buildMessageFormatSource(props.value));
        error.value = undefined;
    } catch (caughtError) {
        error.value = caughtError;
    }
});

const params = computed(() => {
    if (message.value === undefined) {
        return {};
    }
    const params: Record<string, string> = {};
    visit(message.value, {
        value(value) {
            if (value.type === 'variable') {
                params[value.name] = `{$${value.name}}`;
            }
        },
    });
    return params;
});

const selectors = computed(() => {
    if (message.value === undefined || message.value.type === 'message') {
        return [];
    }
    return message.value.selectors.map((variableRef) => variableRef.name);
});

const variants = computed(() => {
    if (message.value === undefined || message.value.type === 'message') {
        return [];
    }
    return message.value.variants.map((variant) => {
        const paramsForSelectors = Object.fromEntries(selectors.value
            .map((selector, index) => [selector, variant.keys[index]] as const)
            .filter(([_, key]) => key.type === 'literal')
            .map(([selector, key]) => [selector, key.value ?? ''] as const));
        return { keys: variant.keys, params: { ...params.value, ...paramsForSelectors } };
    });
});
</script>

<template>
    <template v-if="!error">
        <T v-if="selectors.length === 0" :translatable :params :preview-value="value">{{ translationKey }}</T>
        <table v-else>
            <tr v-for="(variant, index) of variants" :key="index">
                <td v-for="(key, keyIndex) of variant.keys" :key="keyIndex">
                    <code>{{ key.type === 'literal' ? key.value : '*' }}</code>
                </td>
                <td><T :translatable :params="variant.params" :preview-value="value">{{ translationKey }}</T></td>
            </tr>
        </table>
    </template>
    <template v-else>
        {{ value }}
        <div v-if="error" class="alert alert-danger mt-2">
            {{ error }}
        </div>
    </template>
</template>
