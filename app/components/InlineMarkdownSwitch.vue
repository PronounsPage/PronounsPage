<script setup lang="ts">
const modelValue = defineModel<boolean>();
</script>

<template>
    <div class="small text-muted mb-2">
        <div class="form-check form-switch my-1">
            <label>
                <input v-model="modelValue" class="form-check-input" type="checkbox" role="switch">
                <T>profile.markdown.enable</T>
            </label>
        </div>
        <InlineMarkdownInstructions />
    </div>
</template>
