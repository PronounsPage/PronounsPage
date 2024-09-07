<script setup lang="ts">
const modelValue = defineModel<string[]>({ required: true });

defineProps<{
    label: string;
    categories: string[];
}>();

const toggleCategory = (category: string) => {
    modelValue.value = modelValue.value.includes(category)
        ? modelValue.value.filter((c) => c !== category)
        : [...modelValue.value, category];
};
</script>

<template>
    <div v-if="categories" class="form-group">
        <label><strong><Spelling :text="label" /><T>quotation.colon</T></strong></label>
        <button
            v-for="category in categories"
            :key="category"
            type="button"
            :class="['badge border mx-1 text-decoration-none',
                     modelValue.includes(category) ? 'bg-primary text-white' : 'bg-light text-primary']"
            @click.prevent="toggleCategory(category)"
        >
            <Spelling :text="category" />
        </button>
    </div>
</template>
