<script setup lang="ts">
import { NULL_PRONOUNS_MAXLENGTH } from '~/src/buildPronoun.ts';

const runtimeConfig = useRuntimeConfig();
const config = useConfig();

const open = ref(false);
const base = ref('');

const link = computed((): string | null => {
    if (!base.value) {
        return null;
    }
    return `${runtimeConfig.public.baseUrl + (config.pronouns.prefix || '')}/:${base.value}`;
});
</script>

<template>
    <template v-if="config.pronouns.enabled && config.pronouns.generator.enabled">
        <button
            v-if="!open"
            type="button"
            class="btn btn-outline-primary w-100"
            @click.prevent="open = true"
        >
            <Icon v="sliders-h-square" />
            <T>pronouns.null.button</T>
        </button>
        <div v-else class="card">
            <div class="card-header">
                <Icon v="sliders-h-square" />
                <T>pronouns.null.button</T><T>quotation.colon</T>
            </div>
            <div class="card-body">
                <div class="form-group">
                    <label for="nullPronounsBase"><T>pronouns.null.base</T></label>
                    <input
                        id="nullPronounsBase"
                        v-model="base"
                        class="form-control"
                        :maxlength="NULL_PRONOUNS_MAXLENGTH"
                    >
                </div>
            </div>
            <div v-if="link" class="card-footer">
                <LinkInput :link="link" />
                <div v-if="config.pronouns.generator.disclaimer ?? true" class="alert alert-warning">
                    <Icon v="exclamation-triangle" />
                    <T>pronouns.generated</T>
                </div>
            </div>
        </div>
    </template>
</template>
