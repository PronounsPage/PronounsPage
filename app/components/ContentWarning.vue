<script setup lang="ts">
defineProps<{
    warnings: string[];
    dismissed?: boolean;
}>();

const emit = defineEmits<{
    dismiss: [];
    blur: [];
}>();
</script>

<template>
    <div class="alert alert-warning text-start shadow p-4">
        <p class="h4">
            <Icon v="engine-warning" />
            <T>profile.sensitive.header</T><T>quotation.colon</T>
        </p>
        <ul>
            <li v-for="warning in warnings" :key="warning">
                {{ warning }}
            </li>
        </ul>
        <button v-show="dismissed" type="button" class="btn btn-outline-success w-100" @click="emit('blur')">
            <Icon v="eye-slash" />
            <T>profile.sensitive.hide</T>
        </button>
        <button v-show="!dismissed" type="button" class="btn btn-outline-success w-100" @click="emit('dismiss')">
            <Icon v="check" />
            <T>profile.sensitive.display</T>
        </button>
    </div>
</template>
