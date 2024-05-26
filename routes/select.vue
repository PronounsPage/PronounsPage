<template>
    <Page>
        <div class="row flex-md-row-reverse">
            <div class="col-12 col-md-6">
                <LanguageMap class="my-4" />
            </div>
            <div class="col-12 col-md-6">
                <div class="list-group my-4">
                    <a
                        v-for="(options, locale) in $locales"
                        :key="locale"
                        :href="options.url"
                        class="list-group-item list-group-item-action list-group-item-hoverable"
                    >
                        <div class="h3">
                            <LocaleIcon :locale="options" class="mx-2" />
                            {{ options.name }}
                            <small v-if="options.extra" class="text-muted">({{ options.extra }})</small>
                        </div>
                    </a>
                </div>
            </div>
        </div>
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
