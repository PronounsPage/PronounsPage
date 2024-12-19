<script setup lang="ts">
const search = ref('');

const isSearchBlank = computed(() => {
    return search.value.trim().length === 0;
});

const searchAsyncData = useAsyncData('search', async () => {
    if (isSearchBlank.value) {
        return [];
    }
    return await $fetch('/api/search', {
        query: {
            text: search.value,
        },
    });
}, {
    watch: [search],
});

const hasNoResults = computed(() => {
    return searchAsyncData.status.value !== 'pending' && searchAsyncData.data.value?.length === 0;
});

const dialogue = useTemplateRef('dialogue');

const open = () => {
    search.value = '';
    searchAsyncData.clear();
    dialogue.value?.showModal();
};

const close = () => {
    dialogue.value?.close();
};

const onKeydown = (event: KeyboardEvent) => {
    if (event.ctrlKey && event.key === 'k') {
        event.preventDefault();
        open();
    }
};
onMounted(() => {
    document.addEventListener('keydown', onKeydown);
});
onUnmounted(() => {
    document.removeEventListener('keydown', onKeydown);
});

const router = useRouter();
watch(router.currentRoute, () => {
    close();
});

defineExpose({ open, close });
</script>

<template>
    <dialog ref="dialogue" class="container m-auto h-100 rounded border">
        <div class="input-group mb-4">
            <span class="input-group-text">
                <Spinner v-if="searchAsyncData.status.value === 'pending'" size="1.25em" />
                <Icon v-else v="search" />
            </span>
            <input
                v-model="search"
                type="search"
                class="form-control border-primary"
                :placeholder="$t('crud.filterLong')"
            >
            <button class="btn btn-outline-danger" @click="close()">
                <Icon v="times" />
            </button>
        </div>
        <div v-if="isSearchBlank" class="alert alert-info">
            <T>search.noInput</T>
        </div>
        <ul
            v-else-if="searchAsyncData.data.value?.length ?? 0 > 0"
            class="list-group"
        >
            <li
                v-for="document of searchAsyncData.data.value"
                :key="`${document.type}-${document.id}`"
                class="list-group-item"
            >
                <SearchItem :document="document" />
            </li>
        </ul>
        <div v-else-if="hasNoResults" class="alert alert-info">
            <T :params="{ search }">search.noResults</T>
        </div>
    </dialog>
</template>
