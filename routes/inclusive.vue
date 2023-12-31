<template>
    <Page>
        <CommunityNav/>

        <h2>
            <Icon v="book-heart"/>
            <T>inclusive.headerLong</T>
        </h2>

        <section>
            <T>inclusive.info</T>
            <Share :title="$t('inclusive.headerLong')"/>
        </section>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']"/>

        <InclusiveDictionary load ref="inclusivedictionary"/>
    </Page>
</template>

<script>
    import { head } from "../src/helpers.js";
    import hash from "../plugins/hash.js";

    export default {
        mixins: [ hash ],
        mounted() {
            this.handleHash(this.config.inclusive.hashNamespace || '', filter => {
                this.$refs.inclusivedictionary.setFilter(filter);
            });
        },
        head() {
            return head({
                title: this.$t('inclusive.headerLong'),
                description: this.$t('inclusive.info')[0],
            });
        },
    }
</script>
