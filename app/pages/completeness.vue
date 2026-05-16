<script setup lang="ts">
import type { LocaleStatsData } from '#server/buildStats.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

definePageMeta({
    translatedPaths: (config) => config.locale !== '_' ? [] : ['/completeness'],
});

const { data: stats } = await useFetch('/api/admin/stats/public');

const localeNames = Object.fromEntries(buildLocaleList('_', true).map((l) => [l.code, l.name]));
const titleCase = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

const MODULES = ['pronouns', 'nouns', 'sources', 'terms', 'inclusive', 'calendar', 'names', 'blog', 'links', 'english', 'census', 'mutualAid'] as const;

const rows = computed((): (LocaleStatsData & { code: LocaleCode; users: number })[] => {
    if (!stats.value) {
        return [];
    }
    return Object.entries(stats.value.locales)
        .map(([code, e]) => ({ code: code as LocaleCode, ...e }))
        .sort((a, b) => {
            if (a.published !== b.published) {
                return a.published ? -1 : 1;
            }
            return b.users - a.users;
        });
});
</script>

<template>
    <Page wide>
        <h2><Icon v="tachometer" /> Locale completeness dashboard</h2>

        <div class="table-responsive">
            <table class="table completeness-table">
                <thead class="table-dark">
                    <tr>
                        <th>Locale</th>
                        <th class="text-center">
                            Translations
                        </th>
                        <th v-for="mod in MODULES" :key="mod" class="text-center">
                            {{ titleCase(mod) }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.code">
                        <th>
                            <div>
                                <strong>{{ localeNames[row.code] }}</strong>
                                <code class="ms-2 small">{{ row.code }}</code>
                                <span v-if="!row.published" class="badge bg-warning text-dark ms-2">unpublished</span>
                            </div>
                            <div class="small">
                                {{ row.users.toLocaleString() }} profiles
                            </div>
                            <div v-if="row.plausible" class="small">
                                {{ row.plausible.visitors.toLocaleString() }} vis./mo
                            </div>
                        </th>
                        <td class="text-center small" :class="row.translations.missing === 0 ? 'table-success' : 'table-warning'">
                            {{ row.translations.count }}
                            <br>
                            <span v-if="row.translations.missing > 0" class="badge" :class="row.translations.missing >= 16 ? 'text-bg-danger' : 'text-bg-warning'">
                                <Icon v="times" />
                                {{ row.translations.missing }}
                            </span>
                            <span v-if="row.translations.awaitingApproval > 0" class="badge" :class="row.translations.awaitingApproval >= 16 ? 'text-bg-danger' : 'text-bg-warning'">
                                <Icon v="gavel" />
                                {{ row.translations.awaitingApproval }}
                            </span>
                        </td>
                        <template v-for="mod in MODULES" :key="mod">
                            <td v-if="!row[mod].enabled" class="text-center small">
                                —
                            </td>
                            <td v-else-if="mod === 'pronouns'" class="text-center small table-success">
                                {{ row.pronouns.count }}
                                <br>
                                <small>{{ row.pronouns.groups }} groups</small>
                                <br>
                                <small>{{ row.pronouns.examples }} examples</small>
                            </td>
                            <td v-else-if="mod === 'census'" class="text-center small table-success">
                                {{ row.census.editions }} editions
                                <br>
                                <small>~{{ row.census.avgUsefulResponses }} resp.</small>
                            </td>
                            <td v-else-if="mod === 'blog'" class="text-center small table-success">
                                {{ row.blog.posts }}
                            </td>
                            <td v-else-if="mod === 'links'" :class="['text-center', 'small', row.links.count >= 10 ? 'table-success' : 'table-warning']">
                                {{ row.links.count }}
                            </td>
                            <td v-else-if="mod === 'calendar'" :class="['text-center', 'small', row.calendar.events >= 10 ? 'table-success' : 'table-warning']">
                                {{ row.calendar.events }}
                            </td>
                            <td v-else-if="mod === 'english'" class="text-center small table-success">
                                ✓
                            </td>
                            <td v-else :class="['text-center', 'small', row[mod].approved >= 30 ? 'table-success' : 'table-warning']">
                                {{ row[mod].approved }}
                                <template v-if="row[mod].awaiting > 0">
                                    <br>
                                    <span :class="['badge', row[mod].awaiting >= 20 ? 'bg-danger text-white' : 'bg-warning text-black']">
                                        <Icon v="gavel" />
                                        {{ row[mod].awaiting }}
                                    </span>
                                </template>
                            </td>
                        </template>
                    </tr>
                </tbody>
            </table>
        </div>
    </Page>
</template>

<style scoped>
.completeness-table  {
    th, td {
        white-space: nowrap;
        vertical-align: middle;
    }
}
</style>
