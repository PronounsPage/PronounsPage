<script setup lang="ts" generic="T">
const props = defineProps<{
    field: string;
    before: T;
    after: T;
}>();

const emit = defineEmits<{
    change: [string, boolean];
}>();

const propagate = ref(false);

const hasChanges = computed(() => {
    return JSON.stringify(props.before) !== JSON.stringify(props.after);
});

const emitChanged = () => {
    emit('change', props.field, hasChanges.value && propagate.value);
};
watch(hasChanges, emitChanged);
watch(propagate, emitChanged);
</script>

<template>
    <div v-if="hasChanges" class="form-check form-switch my-2">
        <label>
            <input v-model="propagate" class="form-check-input" type="checkbox" role="switch">
            <T>profile.editor.propagate</T>
        </label>
    </div>
</template>
