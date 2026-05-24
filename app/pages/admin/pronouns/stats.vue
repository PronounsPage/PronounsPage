<script setup lang="ts">
import { PermissionAreas } from '#shared/helpers.ts';
import { sentiments, sumSentiments } from '#shared/opinions.ts';
import { buildPronounUsage } from '#shared/pronouns/buildPronoun.ts';
import { loadPronounLibrary } from '~/src/data.ts';

const config = useConfig();
const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: `${translator.translate('admin.header')} • Profiles`,
}, translator);

const { data: pronounStats } = await useFetch(
    `/api/pronouns/stats`,
    { server: false, lazy: true },
);

const pronounLibrary = await loadPronounLibrary(config);

const pronounStatEntries = computed(() => {
    if (pronounStats.value === undefined) {
        return undefined;
    }
    return Object.entries(pronounStats.value).map(([pronounPath, pronounStat]) => ({
        id: pronounPath,
        usage: buildPronounUsage(pronounLibrary, pronounPath, config, translator),
        stat: pronounStat,
        total: sumSentiments(pronounStat),
    }));
});
</script>

<template>
    <Page>
        <NotFound v-if="!$isGranted(PermissionAreas.Basic)" />
        <div v-else>
            <p>
                <NuxtLink to="/admin">
                    <Icon v="user-cog" />
                    <T>admin.header</T>
                </NuxtLink>
            </p>
            <h2>
                <Icon v="tags" />
                Pronoun statistics
            </h2>

            <p>
                this table shows which pronouns are used by our users in their cards with their chosen sentiment.
                the sentiment “/” means that it is a custom opinion without a specified sentiment,
                for most cases you can treat it like neutral.
                if a pronoun shows up empty, the user inserted an invalid value.
            </p>

            <Loading :value="pronounStatEntries">
                <Table :data="pronounStatEntries!">
                    <template #header>
                        <span></span>
                        <span v-for="sentiment of sentiments" :key="sentiment ?? '_'">
                            <T>profile.opinions.sentiments.{{ sentiment }}</T>
                        </span>
                        <Spelling text="/" />
                    </template>
                    <template #row="{ el: { id: path, usage, stat, total } }">
                        <NuxtLink :to="`/${encodeURIComponent(path)}`">
                            <Spelling :text="usage?.short.options.join(usage?.short.glue)" />
                        </NuxtLink>
                        <span v-for="sentiment of [...sentiments, '_' as const]" :key="sentiment">
                            <template v-if="stat[sentiment]">
                                <span class="d-display-block w-50">
                                    {{ (stat[sentiment] * 100 / total).toFixed(2) }} %
                                </span>
                                <span class="text-muted">
                                    ({{ stat[sentiment] }})
                                </span>
                            </template>
                        </span>
                    </template>
                </Table>
            </Loading>
        </div>
    </Page>
</template>

<style lang="scss">
.row-header, .row-content {
    grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr;
}
</style>
