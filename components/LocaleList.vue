<template>
    <div class="list-group d-flex flex-wrap flex-row">
        <template v-for="(options, locale) in locales">
            <a
                v-if="filter === '' || options.matches(filter)"
                :key="locale"
                :href="options.url"
                class="list-group-item list-group-item-action list-group-item-hoverable w-md-50"
            >
                <div class="h3">
                    <LocaleIcon :locale="options" class="mx-2" />
                    {{ options.name }}
                    <small v-if="options.extra" class="text-muted">({{ options.extra }})</small>
                </div>
            </a>
        </template>
    </div>
</template>

<script lang="ts">
import type { LocaleDescription } from '~/locale/locales.ts';

export default {
    props: {
        locales: { required: true, type: Object as () => Record<string, LocaleDescription> },
        filter: { default: '', type: String },
    },
};
</script>
