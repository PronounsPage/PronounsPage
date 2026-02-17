<script setup lang="ts">
import { DateTime } from 'luxon';

export type Author = string | Record<string, string>;

const props = defineProps<{
    published: string; // yyyy-mm-dd
    authors: Author[];
    translators?: Author[];
    links?: Author[];
    note?: string;
}>();

// TODO
// 'es': 'Traducido por',
// 'ar': 'مُترجَمة من قِبَل',
// 'ru': 'Перевод:',
// 'pl': 'Tłumaczenie:',
// 'en': 'Translated by',
</script>

<template>
    <ul class="list-inline small">
        <li class="list-inline-item">
            <Icon v="calendar" />
            {{ DateTime.fromISO(props.published).toLocaleString(DateTime.DATE_FULL) }}
        </li>
        <li class="list-inline-item">
            <Icon v="user-edit" />
            <ImprintAuthorList :authors="authors" />
        </li>
        <li v-if="translators && translators.length > 0" class="list-inline-item">
            <Icon v="language" />
            <ImprintAuthorList :authors="translators" />
        </li>
        <li v-if="links && links.length > 0" class="list-inline-item">
            <Icon v="link" />
            <ImprintAuthorList :authors="links" />
        </li>
        <li v-if="note" class="list-inline-item">
            <Icon v="info-circle" /> {{ note }}
        </li>
    </ul>
</template>
