<script setup lang="ts">
const filter = defineModel<string>();

defineProps<{
    categories?: string[];
    submitButton: boolean;
}>();

const emit = defineEmits<{
    submitClicked: [],
}>();

const filterInput = useTemplateRef<HTMLInputElement>('filterInput');
</script>

<template>
    <section class="sticky-top pt-md-2">
        <div class="input-group bg-white">
            <span class="input-group-text">
                <Icon v="filter" />
            </span>
            <input
                ref="filterInput"
                v-model="filter"
                type="search"
                class="form-control border-primary"
                :placeholder="$t('crud.filterLong')"
            >
            <button v-if="filter" class="btn btn-outline-danger" @click="filter = ''; filterInput?.focus()">
                <Icon v="times" />
            </button>
            <button
                v-if="submitButton"
                class="btn btn-success"
                @click="emit('submitClicked')"
            >
                <Icon v="plus-circle" />
                <T>nouns.submit.action</T>
            </button>
        </div>
        <div v-if="categories" class="btn-group d-flex flex-wrap flex-md-nowrap pt-1 bg-white">
            <button
                v-for="category of categories"
                :key="category"
                :class="[
                    'btn btn-sm',
                    filter === `:${category}` ? 'btn-primary' : 'btn-outline-primary',
                    'd-flex justify-content-center align-items-center gap-1',
                ]"
                @click="filter = filter === `:${category}` ? '' : `:${category}`"
            >
                <Spelling :text="category" />
            </button>
        </div>
    </section>
</template>
