<script setup lang="ts">
import type { MarkdownPostData } from '#shared/types/blog.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import type { LocaleCode } from '~~/locale/locales';

defineProps<{
    v: Record<LocaleCode, MarkdownPostData['slug']>;
}>();

const { $locales: locales } = useNuxtApp();

const buildLocalisedLink = (locale: LocaleCode, slug: string): string => {
    return getUrlForLocale(locale) + encodeURI(slug);
};

const getLocaleName = (locale: LocaleCode): string => {
    return locales[locale]?.name || locale;
};
</script>

<template>
    <ul class="list-inline">
        <li class="list-inline-item">
            <Icon v="language" />
        </li>
        <li v-for="(slug, locale) in v" :key="locale" class="list-inline-item">
            <a :href="buildLocalisedLink(locale, slug)" target="_blank" rel="noopener" class="badge text-bg-info">{{ getLocaleName(locale) }}</a>
        </li>
    </ul>
</template>
