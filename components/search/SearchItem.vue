<script setup lang="ts">
import type { SearchDocument } from '~/src/search.ts';

const props = defineProps<{
    document: SearchDocument;
}>();

const iconBySearchDocumentType: Record<SearchDocument['type'], string> = {
    pronoun: 'tags',
    noun: 'book',
    source: 'books',
    link: 'bookmark',
    faq: 'map-marker-question',
    blog: 'pen-nib',
    term: 'flag',
    inclusive: 'book-heart',
    calendar: 'calendar-star',
};

const icon = computed(() => {
    return iconBySearchDocumentType[props.document.type];
});

const searchDocumentTypesWithImage: SearchDocument['type'][] = ['source', 'blog', 'term', 'calendar'];

const searchDocumentTypeHasImage = computed(() => {
    return searchDocumentTypesWithImage.includes(props.document.type);
});
</script>

<template>
    <nuxt-link :to="document.url" class="text-dark">
        <div class="h3">
            <Icon :v="icon" />
            <Spelling :text="document.title" />
        </div>
        <div v-if="searchDocumentTypeHasImage" class="d-flex">
            <div class="col-2">
                <img
                    v-if="document.image"
                    :src="document.image.src"
                    :class="['w-100 pe-2', document.image.class]"
                    :alt="document.image.alt"
                    loading="lazy"
                >
            </div>
            <div class="col">
                <Spelling :text="document.content" />
                <ul v-if="document.date || document.authors" class="list-inline mb-0 small">
                    <li class="list-inline-item small">
                        <Icon v="calendar" />
                        {{ document.date }}
                    </li>
                    <li v-for="author in document.authors" :key="author" class="list-inline-item">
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
        </div>
        <Spelling v-else :text="document.content" />
    </nuxt-link>
</template>
