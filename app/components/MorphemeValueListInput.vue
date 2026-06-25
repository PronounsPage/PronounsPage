<script setup lang="ts">
import type { MorphemeValue } from '#shared/language/morphemes.ts';

defineProps<{
    selected?: boolean;
}>();

const values = defineModel<MorphemeValue[]>({ required: true });

const emit = defineEmits<{
    focus: [];
    blur: [];
}>();

const add = () => {
    values.value.push({ spelling: '' });
};

const remove = () => {
    values.value.pop();
};
</script>

<template>
    <div class="d-inline-flex align-items-center">
        <template
            v-for="(value, index) of values"
            :key="index"
        >
            <span v-if="index > 0" class="text-muted">
                &
            </span>
            <input
                v-model="value.spelling"
                class="form-control d-inline text-center p-0"
                :class="selected ? 'border-primary-subtle' : ''"
                :size="value.spelling.length || 1"
                maxlength="24"
                @focus="emit('focus')"
                @blur="emit('blur')"
            >
        </template>
        <button type="button" class="btn btn-sm px-0 text-success" :aria-label="$t('crud.add')" @click="add()">
            <Icon v="plus-circle" />
        </button>
        <button v-if="values.length > 1" type="button" class="btn btn-sm px-0 text-danger" :aria-label="$t('crud.remove')" @click="remove()">
            <Icon v="minus-circle" />
        </button>
    </div>
</template>
