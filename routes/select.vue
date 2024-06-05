<template>
    <Page>
        <section>
            <div class="input-group mb-3 bg-white">
                <span class="input-group-text">
                    <Icon v="filter" />
                </span>
                <input ref="filter" v-model="filter" class="form-control" autofocus :placeholder="$t('crud.filterLong')">
                <button v-if="filter" class="btn btn-outline-danger" @click="filter = ''; $refs.filter.focus()">
                    <Icon v="times" />
                </button>
            </div>
        </section>

        <div class="list-group d-flex flex-wrap flex-row my-4">
            <template v-for="(options, locale) in $locales">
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
        <!--
        <template #below>
            <LanguageMap />
            <p class="small text-muted my-3">
                <Icon v="info-circle" />
                The complexity of geographical reach of each language is represented in a simplified way
                using locations as defined by the authors of
                <a href="https://wals.info/" target="_blank">The World Atlas of Language Structures</a>.
            </p>
        </template>
        -->
    </Page>
</template>

<script lang="ts">
export default {
    data() {
        return {
            filter: '',
        };
    },
};
</script>

<style lang="scss" scoped>
    @import "assets/variables";

    .list-group-item-hoverable {
        &:hover {
            color: $primary;
            border-inline-start: 3px solid $primary;
            padding-inline-start: calc(#{$list-group-item-padding-x} - 2px);
        }
    }
</style>
