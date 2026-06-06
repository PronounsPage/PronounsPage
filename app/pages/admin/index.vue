<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import buildLocaleList from '#shared/buildLocaleList.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { newDate, PermissionAreas } from '#shared/helpers.ts';
import AdminDashboardLocaleOverview from '~/components/admin/AdminDashboardLocaleOverview.vue';
import type { LocalDescriptionWithConfig } from '~/components/admin/AdminDashboardLocaleOverview.vue';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { loadConfig } from '~/src/data.ts';
import { useMainStore } from '~/store/index.ts';

const { $translator: translator, $isGranted: isGranted } = useNuxtApp();
useSimpleHead({
    title: translator.translate('admin.header'),
}, translator);

const config = useConfig();

const tokenCookie = useCookie('token', longtimeCookieSetting);
const impersonatorCookie = useCookie('impersonator', longtimeCookieSetting);

const { data: stats } = await useFetch('/api/admin/stats');

const getVisibleLocales = async (): Promise<LocalDescriptionWithConfig[]> => {
    const locales = buildLocaleList(config.locale, true);
    return await Promise.all(locales
        .filter((localeDescription) => {
            return isGranted(PermissionAreas.Panel, localeDescription.code) &&
                stats.value?.locales[localeDescription.code];
        })
        .map(async (localeDescription) => ({
            ...localeDescription,
            config: await loadConfig(localeDescription.code),
        })));
};

const visibleLocales = await getVisibleLocales();

const store = useMainStore();

const adminNotifications = ref(store.user ? store.user.adminNotifications ?? 7 : 7);
watch(adminNotifications, async () => {
    const res = await $fetch('/api/admin/set-notification-frequency', {
        method: 'POST',
        body: { frequency: adminNotifications.value },
    });
    await store.setToken(res!.token);
});

const filterAttention = ref<boolean>(false);

const router = useRouter();
const impersonate = async (email: string) => {
    // For some reason, nitro is having issues pulling the return type here
    const { token } = await $fetch(`/api/admin/impersonate/${encodeURIComponent(email)}`) as { token: string };
    impersonatorCookie.value = tokenCookie.value;
    tokenCookie.value = token;
    await router.push({ name: 'user' });
    setTimeout(() => window.location.reload(), 500);
};
</script>

<template>
    <Page wide>
        <NotFound v-if="!$multiIsGranted([PermissionAreas.Panel, PermissionAreas.External])" />
        <div v-else>
            <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center">
                <div>
                    <h2>
                        <Icon v="user-cog" />
                        <T>admin.header</T>
                    </h2>

                    <p v-if="stats" class="small">
                        <em>
                            Stats calculated at:
                            <span
                                :class="stats.calculatedAt < (newDate().getTime() - 24 * 60 * 60 * 1000) / 1000
                                    ? `badge bg-danger text-white`
                                    : ''"
                            >
                                {{ $datetime(stats.calculatedAt) }}
                            </span>
                        </em>
                    </p>
                </div>
                <div class="form-check form-switch my-2">
                    <label>
                        <input v-model="filterAttention" class="form-check-input" type="checkbox" role="switch">
                        <Icon v="filter" />
                        Only show items requiring attention
                    </label>
                </div>
            </div>

            <h3>General</h3>

            <div class="row mb-4">
                <AdminDashboardCard
                    v-if="stats && $multiIsGranted([PermissionAreas.Users, PermissionAreas.Community])"
                    v-show="!filterAttention"
                    icon="users"
                    header="Users"
                    link="/admin/users"
                    :counts="[
                        { count: stats.overall.users },
                        { name: 'admins', count: stats.overall.admins },
                    ]"
                />
                <AdminDashboardCard
                    v-if="stats && $multiIsGranted([PermissionAreas.Users, PermissionAreas.Community])"
                    v-show="!filterAttention || stats.overall.bansPending"
                    icon="ban"
                    header="Pending bans"
                    link="/admin/pending-bans"
                    :counts="[
                        { count: stats.overall.bansPending, warning: 1, danger: 16 },
                    ]"
                />
                <AdminDashboardCard
                    v-if="stats && $multiIsGranted([PermissionAreas.Users, PermissionAreas.Community])"
                    v-show="!filterAttention || stats.overall.userReports"
                    icon="siren-on"
                    header="Abuse reports"
                    link="/admin/abuse-reports"
                    :counts="[
                        { count: stats.overall.userReports, warning: 1, danger: 16 },
                    ]"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Panel)"
                    icon="user-cog"
                    link="/admin/moderation"
                    header="Moderation rules"
                />
                <AdminDashboardCard
                    v-if="stats && $isGranted(PermissionAreas.Code)"
                    v-show="!filterAttention || stats.overall.cardsQueue"
                    icon="id-card"
                    header="Cards queue"
                    :counts="[
                        { count: stats.overall.cardsQueue, warning: 16, danger: 64 },
                    ]"
                />
                <AdminDashboardCard
                    v-if="stats && $isGranted(PermissionAreas.Code)"
                    v-show="!filterAttention || stats.overall.linksQueue"
                    icon="link"
                    header="Links queue"
                    :counts="[
                        { count: stats.overall.linksQueue, warning: 64, danger: 256 },
                    ]"
                />
                <AdminDashboardCard
                    v-if="stats && $isGranted(PermissionAreas.Superuser)"
                    v-show="!filterAttention"
                    icon="gem"
                    header="Supporters"
                    :counts="[
                        { name: 'monthly', count: stats.overall.subscriptions.activeMonthly },
                        { name: 'yearly', count: stats.overall.subscriptions.activeYearly },
                        { name: 'expired', count: stats.overall.subscriptions.expired },
                    ]"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Panel)"
                    icon="bell"
                    header="Email notifications"
                >
                    <span v-for="(label, value) in { 0: 'Never', 1: 'Daily', 7: 'Weekly' }" :key="value" class="form-check form-check-inline">
                        <input
                            :id="`notificationFrequency_${value}`"
                            v-model="adminNotifications"
                            class="form-check-input"
                            type="radio"
                            name="inlineRadioOptions"
                            :value="value"
                        >
                        <label class="form-check-label" :for="`notificationFrequency_${value}`">{{ label }}</label>
                    </span>
                </AdminDashboardCard>
                <AdminDashboardCard
                    v-show="!filterAttention"
                    v-if="$multiIsGranted([PermissionAreas.Users, PermissionAreas.Community])"
                    icon="user-secret"
                    header="@example"
                >
                    <button type="button" class="btn btn-primary btn-sm" @click="impersonate('example@pronouns.page')">
                        Impersonate
                    </button>
                </AdminDashboardCard>
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Panel)"
                    icon="b:discord"
                    link="https://team-discord.pronouns.page"
                    header="Team Discord"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Panel)"
                    icon="palette"
                    link="/brand"
                    header="Brand guidelines & assets"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $multiIsGranted([PermissionAreas.Panel, PermissionAreas.External])"
                    icon="file-spreadsheet"
                    link="/admin/timesheets"
                    header="Volunteering timesheets"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Code)"
                    icon="tasks"
                    link="/kanban"
                    header="Kanban board"
                />
                <AdminDashboardCard
                    v-show="!filterAttention && $isGranted(PermissionAreas.Code)"
                    icon="file-code"
                    link="https://bump.sh/pronounspage/docs/4c8d1a3a-ae61-4965-b61d-22ceec897599/versions/new"
                    header="Deploy API docs"
                />
            </div>

            <AdminDashboardLocaleOverview
                v-for="locale in visibleLocales"
                :key="locale.code"
                :locale
                :stats="stats?.locales[locale.code]"
                :filter-attention
            />
        </div>
    </Page>
</template>
