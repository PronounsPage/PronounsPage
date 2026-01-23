<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import type { Color, ModalSize } from '#shared/bootstrap.ts';

export interface DialogueMessage {
    icon?: string;
    header?: string;
    message?: string;
    margin?: boolean;
    size?: ModalSize;
}

withDefaults(defineProps<{
    choice?: boolean;
    colour?: Color;
} & DialogueMessage>(), {
    margin: true,
    colour: 'primary',
});

const emit = defineEmits<{
    confirm: [];
    cancel: [];
}>();

onKeyStroke('Escape', () => emit('cancel'));
onKeyStroke('Enter', () => emit('confirm'));
</script>

<template>
    <div class="modal d-block-force modal-shown" @click.self="emit('cancel')">
        <div :class="['modal-dialog', 'modal-dialog-centered', 'modal-dialog-scrollable', size ? `modal-${size}` : '']" role="document">
            <div class="modal-content shadow">
                <div v-if="header" class="modal-header">
                    <p class="h5 modal-title">
                        <Icon v-if="icon" :v="icon" />
                        {{ header }}
                    </p>
                </div>
                <div v-if="message" class="modal-body">
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <p :class="[margin ? 'py-5 text-center' : '']" v-html="message"></p>
                </div>
                <div v-if="choice" class="modal-footer">
                    <button type="button" class="btn btn-outline-dark" @click="emit('cancel')">
                        {{ $t('confirm.no') }}
                    </button>
                    <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm')">
                        {{ $t('confirm.yes') }}
                    </button>
                </div>
                <div v-else class="modal-footer">
                    <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm')">
                        {{ $t('confirm.ok') }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
