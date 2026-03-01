<script setup lang="ts">
const modelValue = defineModel<boolean>();

const config = useConfig();
</script>

<template>
    <div v-if="config.pronouns.comprehensive" class="btn-group" role="group">
        <button
            type="button"
            :class="['btn btn-sm', !modelValue ? 'btn-primary' : 'btn-outline-primary']"
            @click="modelValue = false"
        >
            <T>pronouns.comprehensive.simple</T>
        </button>
        <button
            type="button"
            :class="['btn btn-sm', modelValue ? 'btn-primary' : 'btn-outline-primary']"
            @click="modelValue = true"
        >
            <T>pronouns.comprehensive.comprehensive</T>
        </button>
    </div>
</template>
