<template>
    <Page>
        <div class="list-group d-flex flex-wrap flex-row my-4">
            <a
                v-for="(options, locale) in $locales"
                :key="locale"
                :href="options.url"
                :class="['list-group-item', 'list-group-item-action', locale === highlightedLocale ? 'list-group-item-highlighted' : '', 'w-md-50']"
                @mouseenter="highlightedLocale = locale"
                @mouseleave="highlightedLocale = null"
            >
                <div class="h3">
                    <LocaleIcon :locale="options" class="mx-2" />
                    {{ options.name }}
                    <small v-if="options.extra" class="text-muted">({{ options.extra }})</small>
                </div>
            </a>
        </div>
        <template #below>
            <!-- @vue-ignore -->
            <LanguageMap :highlighted-locale="highlightedLocale" @update="(locale) => highlightedLocale = locale" />
            <p class="small text-muted my-3">
                <Icon v="info-circle" />
                The complexity of geographical reach of each language is represented in a simplified way
                using locations as defined by the authors of
                <a href="https://wals.info/" target="_blank">The World Atlas of Language Structures</a>.
            </p>
        </template>
    </Page>
</template>
<script lang="ts">
import Vue from 'vue';

export default Vue.extend({
    data() {
        return {
            highlightedLocale: null as string | null,
        };
    },
});
</script>
<style lang="scss" scoped>
    @import "assets/variables";

    .list-group-item-highlighted {
          border-left: 3px solid $primary !important;
          padding-inline-start: calc(#{$list-group-item-padding-x} - 2px);
    }
</style>
