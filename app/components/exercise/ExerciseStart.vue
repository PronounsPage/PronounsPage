<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

const emit = defineEmits<{
    start: [];
}>();

onKeyStroke('Enter', () => emit('start'));
</script>

<template>
    <div class="card">
        <div class="card-body">
            <T>pronouns.exercise.intro</T>
        </div>
        <div class="card-footer">
            <button
                type="button"
                class="btn btn-primary w-100"
                @click="emit('start')"
            >
                <T>pronouns.exercise.action.start</T>
            </button>
        </div>
    </div>
</template>
