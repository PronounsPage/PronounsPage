<template>
    <Page>
        <LinksNav />

        <AcademicLinks />

        <Separator icon="heart" />
        <Support />
        <section>
            <Share :title="$t('links.academic.header')" />
        </section>
    </Page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { head } from '../src/helpers.ts';

export default defineComponent({
    head() {
        return head({
            title: this.$t('links.academic.header'),
        }, this.$translator);
    },
});
</script>
