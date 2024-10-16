<script setup lang="ts">
import { isEmoji } from '~/src/helpers.ts';

const runtimeConfig = useRuntimeConfig();
const config = useConfig();

const open = ref(false);
const base = ref('');

const link = computed((): string | null => {
    if (!isEmoji(base.value)) {
        return null;
    }
    return `${runtimeConfig.public.baseUrl + (config.pronouns.prefix || '')}/${base.value}`;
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
            <T>pronouns.emoji.button</T>
        </button>
        <div v-else class="card">
            <div class="card-header">
                <Icon v="sliders-h-square" />
                <T>pronouns.emoji.button</T><T>quotation.colon</T>
            </div>
            <div class="card-body">
                <div class="form-group">
                    <label for="emojiPronounsBase"><T>pronouns.emoji.base</T></label>
                    <input
                        id="emojiPronounsBase"
                        v-model="base"
                        class="form-control"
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
