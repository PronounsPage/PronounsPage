<script setup lang="ts">
import type { LocaleStatsData } from '#server/buildStats.ts';
import { formatFonts } from '#shared/fonts.ts';
import { PermissionAreas } from '#shared/helpers.ts';
import type { Config } from '~~/locale/config.ts';
import type { LocaleDescription } from '~~/locale/locales.ts';

export type LocalDescriptionWithConfig = Omit<LocaleDescription, 'matches' | 'fullName'> & { config: Config };

defineProps<{
    locale: LocalDescriptionWithConfig;
    stats: { users: number } & LocaleStatsData | undefined;
    filterAttention: boolean;
}>();
</script>

<template>
    <h3 :style="`--font-headings: ${formatFonts(locale.config.style.fontHeadings)}`">
        {{ locale.name }} {{ locale.extra ? `(${locale.extra})` : '' }}
        <small v-if="!locale.published" class="text-muted">(not published yet)</small>
    </h3>
    <div class="row mb-4">
        <AdminDashboardCard
            v-if="stats && $isGranted(PermissionAreas.Users, locale.code)"
            v-show="!filterAttention"
            :locale="locale.code"
            icon="users"
            header="Profiles"
            link="/admin/profiles"
            :counts="[
                { count: stats.users },
            ]"
        />
        <AdminDashboardCard
            v-if="stats && locale.config.pronouns.enabled"
            v-show="!filterAttention"
            :locale="locale.code"
            icon="tags"
            header="Pronouns"
            :link="`/${encodeURIComponent(locale.config.pronouns.route)}`"
        >
            <LocaleLink link="/admin/pronouns/stats" class="btn btn-sm btn-secondary text-white" :locale="locale.code">
                Statistics
            </LocaleLink>
        </AdminDashboardCard>
        <AdminDashboardCard
            v-if="stats &&
                locale.config.nouns?.enabled &&
                $isGranted(PermissionAreas.Nouns, locale.code) &&
                (stats.nouns.approved > 0 || stats.nouns.awaiting > 0)"
            v-show="!filterAttention || stats.nouns.awaiting"
            :locale="locale.code"
            icon="book"
            header="Dictionary"
            :link="`/${encodeURIComponent(locale.config.nouns.route)}`"
            :counts="[
                { count: stats.nouns.approved },
                { name: 'awaiting', count: stats.nouns.awaiting, warning: 1, danger: 16 },
            ]"
        />
        <AdminDashboardCard
            v-if="stats &&
                locale.config.inclusive?.enabled &&
                $isGranted(PermissionAreas.Inclusive, locale.code) &&
                (
                    stats.inclusive.approved > 0 ||
                    stats.inclusive.awaiting > 0
                )"
            v-show="!filterAttention || stats.inclusive.awaiting"
            :locale="locale.code"
            icon="book-heart"
            header="Inclusive"
            :link="`/${encodeURIComponent(locale.config.inclusive.route)}`"
            :counts="[
                { count: stats.inclusive.approved },
                {
                    name: 'awaiting',
                    count: stats.inclusive.awaiting,
                    warning: 1,
                    danger: 16,
                },
            ]"
        />
        <AdminDashboardCard
            v-if="stats &&
                locale.config.terminology?.enabled &&
                $isGranted(PermissionAreas.Terms, locale.code) &&
                (stats.terms.approved > 0 || stats.terms.awaiting > 0)"
            v-show="!filterAttention || stats.terms.awaiting"
            :locale="locale.code"
            icon="flag"
            header="Terminology"
            :link="`/${encodeURIComponent(locale.config.terminology.route)}`"
            :counts="[
                { count: stats.terms.approved },
                { name: 'awaiting', count: stats.terms.awaiting, warning: 1, danger: 16 },
            ]"
        />
        <AdminDashboardCard
            v-if="stats &&
                locale.config.sources?.enabled &&
                $isGranted(PermissionAreas.Sources, locale.code) &&
                (stats.sources.approved > 0 || stats.sources.awaiting > 0)"
            v-show="!filterAttention || stats.sources.awaiting"
            :locale="locale.code"
            icon="books"
            header="Sources"
            :link="`/${encodeURIComponent(locale.config.sources.route)}`"
            :counts="[
                { count: stats.sources.approved },
                { name: 'awaiting', count: stats.sources.awaiting, warning: 1, danger: 16 },
            ]"
        />
        <AdminDashboardCard
            v-if="stats &&
                locale.config.names?.enabled &&
                $isGranted(PermissionAreas.Names, locale.code) &&
                (stats.names.approved > 0 || stats.names.awaiting > 0)"
            v-show="!filterAttention || stats.names.awaiting"
            :locale="locale.code"
            icon="signature"
            header="Names"
            :link="`/${encodeURIComponent(locale.config.names.route)}`"
            :counts="[
                { count: stats.names.approved },
                { name: 'awaiting', count: stats.names.awaiting, warning: 1, danger: 16 },
            ]"
        />
        <AdminDashboardCard
            v-if="locale.config.blog?.enabled &&
                $isGranted(PermissionAreas.Blog, locale.code)"
            v-show="!filterAttention"
            :locale="locale.code"
            icon="pen-nib"
            header="Blog"
        >
            <LocaleLink link="/admin/blog/editor" class="btn btn-sm btn-secondary text-white" :locale="locale.code">
                Editor
            </LocaleLink>
        </AdminDashboardCard>
        <AdminDashboardCard
            v-if="stats &&
                $isGranted(PermissionAreas.Translations, locale.code) ||
                stats &&
                $isGranted(PermissionAreas.Code, locale.code) &&
                stats.translations.awaitingMerge > 0"
            v-show="!filterAttention ||
                stats.translations.missing ||
                stats.translations.awaitingApproval ||
                stats.translations.awaitingMerge"
            :locale="locale.code"
            icon="language"
            header="Translations"
            link="/admin/translations"
            :counts="[
                {
                    name: 'missing',
                    link: '/admin/translations/missing',
                    count: stats.translations.missing,
                    warning: 1,
                    danger: 16,
                    enabled: $isGranted(PermissionAreas.Translations, locale.code),
                },
                {
                    name: 'proposed',
                    link: '/admin/translations/awaiting',
                    count: stats.translations.awaitingApproval,
                    warning: 1,
                    danger: 16,
                    enabled: $isGranted(PermissionAreas.Translations, locale.code),
                },
                {
                    name: 'not merged',
                    link: '/admin/translations/awaiting',
                    count: stats.translations.awaitingMerge,
                    warning: 1,
                    danger: 16,
                    enabled: $isGranted(PermissionAreas.Code, locale.code),
                },
            ]"
        />
    </div>
</template>
