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

const props = withDefaults(defineProps<{
    choice?: boolean;
    colour?: Color;
    value?: string | string[];
} & DialogueMessage>(), {
    margin: true,
    colour: 'primary',
});

const emit = defineEmits<{
    confirm: [value: string | string[] | undefined];
    cancel: [];
}>();

const editedValue = ref(props.value);

onKeyStroke('Escape', () => {
    emit('cancel');
});

onKeyStroke('Enter', (event) => {
    if (event.target instanceof HTMLElement && event.target.tagName.toLowerCase() === 'textarea') {
        return;
    }
    emit('confirm', editedValue.value);
});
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
                    <p :class="[margin ? 'py-5 text-center' : '']" v-html="message"></p>
                </div>
                <div v-if="editedValue !== undefined" class="modal-body">
                    <ListInput v-if="Array.isArray(value)" v-slot="s" v-model="editedValue">
                        <textarea v-model="s.val" class="form-control" rows="5" @keyup="s.update(s.val)" @update="s.update(s.val)"></textarea>
                    </ListInput>
                    <textarea v-else v-model="editedValue" class="form-control" rows="5"></textarea>
                </div>
                <div v-if="choice" class="modal-footer">
                    <button type="button" class="btn btn-outline-dark" @click="emit('cancel')">
                        {{ $t('confirm.no') }}
                    </button>
                    <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm', editedValue)">
                        {{ $t('confirm.yes') }}
                    </button>
                </div>
                <div v-else-if="value !== undefined" class="modal-footer">
                    <button type="button" class="btn btn-outline-dark" @click="emit('cancel')">
                        {{ $t('confirm.dismiss') }}
                    </button>
                    <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm', editedValue)">
                        {{ $t('confirm.save') }}
                    </button>
                </div>
                <div v-else class="modal-footer">
                    <button type="button" :class="`btn btn-${colour}`" @click="emit('confirm', editedValue)">
                        {{ $t('confirm.ok') }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
