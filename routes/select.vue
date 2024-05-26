<template>
    <Page>
        <div class="flex-md-row-reverse">
            <div class="list-group d-flex flex-wrap flex-row">
                <a
                    v-for="(options, locale) in $locales"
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
            </div>
        </div>
        <template #below>
            <LanguageMap />
        </template>
    </Page>
</template>

<script setup lang="ts">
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
