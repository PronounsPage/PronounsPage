<script setup lang="ts">
const search = ref('');

const results = useFetch('/api/search', {
    query: computed(() => ({
        text: search.value,
    })),
});

const searchInput = useTemplateRef('searchInput');
</script>

<template>
    <Page>
        <section class="sticky-top bg-white rounded">
            <div class="input-group">
                <span class="input-group-text">
                    <Icon v="search" />
                </span>
                <input
                    ref="searchInput"
                    v-model="search"
                    type="search"
                    class="form-control border-primary"
                    :placeholder="$t('crud.filterLong')"
                >
                <button v-if="search" class="btn btn-outline-danger" @click="search = ''; searchInput?.focus()">
                    <Icon v="times" />
                </button>
            </div>
        </section>
        <section>
            <ul class="list-group">
                <li
                    v-for="document of results.data.value"
                    :key="`${document.type}-${document.id}`"
                    class="list-group-item"
                >
                    <SearchItem :document="document" />
                </li>
            </ul>
        </section>
    </Page>
</template>
