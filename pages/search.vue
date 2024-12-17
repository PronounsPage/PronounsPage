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
                <li v-for="result of results.data.value" :key="`${result.type}-${result.id}`" class="list-group-item">
                    <SearchItemPronoun v-if="result.type === 'pronoun'" :result="result" />
                    <SearchItemNoun v-else-if="result.type === 'noun'" :result="result" />
                    <SearchItemSource v-else-if="result.type === 'source'" :result="result" />
                    <SearchItemLink v-else-if="result.type === 'link'" :result="result" />
                    <SearchItemFaq v-else-if="result.type === 'faq'" :result="result" />
                    <SearchItemBlog v-else-if="result.type === 'blog'" :result="result" />
                    <SearchItemTerm v-else-if="result.type === 'term'" :result="result" />
                    <SearchItemInclusive v-else-if="result.type === 'inclusive'" :result="result" />
                </li>
            </ul>
        </section>
    </Page>
</template>
