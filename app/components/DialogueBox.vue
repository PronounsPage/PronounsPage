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
                <div v-if="header || $slots.header" class="modal-header">
                    <slot name="header">
                        <p class="h5 modal-title">
                            <Icon v-if="icon" :v="icon" />
                            {{ header }}
                        </p>
                    </slot>
                </div>
                <div v-if="message || $slots.body" class="modal-body">
                    <slot name="body">
                        <!-- eslint-disable-next-line vue/no-v-html -->
                        <p :class="[margin ? 'py-5 text-center' : '']" v-html="message"></p>
                    </slot>
                </div>
                <div class="modal-footer">
                    <slot name="footer">
                        <template v-if="choice">
                            <button type="button" class="btn btn-outline-dark" @click="emit('cancel')">
                                {{ $t('confirm.no') }}
                            </button>
                            <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm')">
                                {{ $t('confirm.yes') }}
                            </button>
                        </template>
                        <template v-else>
                            <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm')">
                                {{ $t('confirm.ok') }}
                            </button>
                        </template>

                    </slot>
                </div>
            </div>
        </div>
    </div>
</template>
