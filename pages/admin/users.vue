<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import type { Dataset } from '~/components/Chart.vue';
import useConfig from '~/composables/useConfig.ts';
import useDialogue from '~/composables/useDialogue.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { longtimeCookieSetting } from '~/src/cookieSettings.ts';

const { $translator: translator } = useNuxtApp();
const dialogue = useDialogue();
useSimpleHead({
    title: `${translator.translate('admin.header')} • Users`,
}, translator);

const tokenCookie = useCookie('token', longtimeCookieSetting);
const impersonatorCookie = useCookie('impersonator', longtimeCookieSetting);

const statsAsyncData = useFetch('/api/admin/stats');
const chartAsyncData = useFetch<Dataset>('/api/admin/stats/users-chart/_', { immediate: false });
await statsAsyncData;

const config = useConfig();
const stats = statsAsyncData.data;

const showUsers = ref(false);
const userFilter = ref('');
const userFilterDelayed = ref('');
const userFilterDelayHandle = ref<ReturnType<typeof setTimeout>>();
const localeFilter = ref(true);
const adminsFilter = ref(false);

const profilesByLocale = computed(() => {
    if (!stats.value) {
        return {};
    }
    return Object.fromEntries(Object.entries(stats.value.locales)
        .map(([locale, localeStats]) => [locale, localeStats.users] as const)
        .sort(([_aLocale, aUsers], [_bLocale, bUsers]) => bUsers - aUsers));
});

watch(userFilter, () => {
    if (userFilterDelayHandle.value !== undefined) {
        clearInterval(userFilterDelayHandle.value);
    }

    userFilterDelayHandle.value = setTimeout(() => {
        userFilterDelayed.value = userFilter.value;
    }, 750);
});

const router = useRouter();
const impersonate = async (email: string) => {
    const { token } = await $fetch(`/api/admin/impersonate/${encodeURIComponent(email)}`);
    impersonatorCookie.value = tokenCookie.value;
    tokenCookie.value = token;
    await router.push(`/${config.user.route}`);
    setTimeout(() => window.location.reload(), 500);
};

const erasure = async (id: string, email: string) => {
    await dialogue.confirm(`Are you sure you want to remove this account (${email})? ` +
        'This should only be done in two cases: ' +
        'an explicit GPDR request directly from the user, ' +
        'or having proof that owner is not yet 13 years old.', 'danger');

    if (await $fetch(`/api/user/data-erasure/${id}`, { method: 'POST' })) {
        await dialogue.alert(`Account ${email} removed successfully`, 'success');
    } else {
        await dialogue.alert(translator.translate('error.generic'), 'danger');
    }
};

const fetchChart = () => {
    if (chartAsyncData.status.value === 'idle') {
        chartAsyncData.execute();
    }
};
</script>

<template>
    <Page>
        <NotFound v-if="!$isGranted('users') && !$isGranted('community')" />
        <div v-else>
            <p>
                <nuxt-link to="/admin">
                    <Icon v="user-cog" />
                    <T>admin.header</T>
                </nuxt-link>
            </p>
            <h2>
                <Icon v="user-cog" />
                Users
            </h2>

            <section>
                <details class="border mb-3" @click="showUsers = true">
                    <summary class="bg-light p-3">
                        <Icon v="users" />
                        Users
                        ({{ stats?.overall.users }} overall, {{ stats?.overall.admins }} admins)
                    </summary>
                    <div v-if="showUsers" class="border-top">
                        <div class="input-group mt-4">
                            <input v-model="userFilter" class="form-control" :placeholder="$t('crud.filterLong')">
                            <button
                                :class="['btn', adminsFilter ? 'btn-secondary' : 'btn-outline-secondary']"
                                @click="adminsFilter = !adminsFilter"
                            >
                                Only admins
                            </button>
                            <button
                                :class="['btn', localeFilter ? 'btn-secondary' : 'btn-outline-secondary']"
                                :disabled="!$isGranted('users', '*') && !$isGranted('community', '*')"
                                @click="localeFilter = !localeFilter"
                            >
                                Only this version
                            </button>
                        </div>
                        <ServerTable
                            endpoint="/api/admin/users"
                            :query="{ filter: userFilterDelayed || undefined, localeFilter: localeFilter || undefined, adminsFilter: adminsFilter || undefined }"
                            :columns="5"
                            count
                        >
                            <template #header>
                                <th class="text-nowrap">
                                    <T>admin.user.user</T>
                                </th>
                                <th class="text-nowrap">
                                    <T>admin.user.createdAt</T>
                                </th>
                                <th class="text-nowrap">
                                    <T>admin.user.email</T>
                                </th>
                                <th class="text-nowrap">
                                    <T>admin.user.roles</T>
                                </th>
                                <th class="text-nowrap">
                                    <T>admin.user.profiles</T>
                                </th>
                            </template>

                            <template #row="s">
                                <td>
                                    <a :href="`https://pronouns.page/@${s.el.username}`">@{{ s.el.username }}</a>
                                    <a v-if="$isGranted('*') || $isGranted('impersonate')" href="#" class="badge bg-primary text-white" @click.prevent="impersonate(s.el.email)"><Icon v="user-secret" /></a>
                                    <nuxt-link v-if="$isGranted('*')" :to="`/admin/audit-log/${s.el.username}/${s.el.id}`" class="badge bg-primary text-white">
                                        <Icon v="file-search" />
                                    </nuxt-link>
                                    <a v-if="$isGranted('*') || $isGranted('community')" href="#" class="badge bg-danger text-white" @click.prevent="erasure(s.el.id, s.el.email)"><Icon v="truck-plow" /></a>
                                </td>
                                <td>
                                    {{ $datetime($ulidTime(s.el.id)) }}
                                </td>
                                <td>
                                    <p>
                                        <a :href="`mailto:${s.el.email}`" target="_blank" rel="noopener">
                                            {{ s.el.email }}
                                        </a>
                                    </p>
                                <!--
                                <ul v-if="s.el.socialConnections.length" class="list-inline">
                                    <li v-for="conn in s.el.socialConnections" class="list-inline-item">
                                        <Icon :v="socialProviders[conn].icon || conn" set="b"/>
                                    </li>
                                </ul>
                                -->
                                </td>
                                <td>
                                    <Roles :user="s.el" />
                                </td>
                                <td>
                                    <ul class="list-unstyled">
                                        <template v-for="locale in s.el.profiles">
                                            <li v-if="$locales[locale]" :key="locale">
                                                <LocaleLink :link="`/@${s.el.username}`" :locale="locale">
                                                    {{ $locales[locale].fullName }}
                                                </LocaleLink>
                                            </li>
                                        </template>
                                    </ul>
                                </td>
                            </template>
                        </ServerTable>
                    </div>
                </details>
            </section>

            <section>
                <details class="border" @toggle="fetchChart()">
                    <summary class="bg-light p-3">
                        <Icon v="chart-line" />
                        Chart
                    </summary>
                    <Loading :value="chartAsyncData.data.value" class="m-0">
                        <ChartSet name="users" :data="chartAsyncData.data.value!" init="cumulative" />
                    </Loading>
                </details>
            </section>

            <section>
                <Chart
                    label="number of profiles by locale"
                    :data="profilesByLocale"
                    type="bar"
                    :options="{
                        indexAxis: 'y',
                        responsive: true,
                        interaction: {
                            intersect: false,
                            mode: 'y',
                        },
                    }"
                />
            </section>
        </div>
    </Page>
</template>
