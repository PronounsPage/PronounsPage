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
                <li v-for="result of results.data.value" :key="result.url" class="list-group-item">
                    <nuxt-link :to="result.url" class="d-flex text-dark">
                        <div class="col-auto pt-1 pe-3">
                            <Icon v="pen-nib" class="h3" />
                        </div>
                        <div class="col-2">
                            <img
                                v-if="result.hero"
                                :src="result.hero.src"
                                :class="['w-100', result.hero.class]"
                                :alt="result.hero.alt"
                                loading="lazy"
                            >
                        </div>
                        <div class="col ps-2">
                            <Spelling class="d-block h4" :text="result.title" />
                            <Spelling :text="result.fragment" />
                            <ul class="list-inline mb-0 small">
                                <li class="list-inline-item small">
                                    <Icon v="calendar" />
                                    {{ result.date }}
                                </li>
                                <li v-for="author in result.authors" :key="author" class="list-inline-item">
                                    <span v-if="author.startsWith('@')" class="badge bg-light text-dark border">
                                        <Icon v="collective-logo.svg" class="invertible" />
                                        {{ author }}
                                    </span>
                                    <span v-else class="badge bg-light text-dark border">
                                        {{ author }}
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </nuxt-link>
                </li>
            </ul>
        </section>
    </Page>
</template>
