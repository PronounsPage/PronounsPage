import { defineNuxtPlugin, useCookie } from 'nuxt/app';
import type { Pinia } from 'pinia';

import useConfig from '../composables/useConfig.ts';

import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { isGrantedForUser, PermissionAreas } from '#shared/helpers.ts';
import type { Account, User } from '#shared/user.ts';
import { parseUserJwt } from '~/src/auth.ts';
import { useMainStore } from '~/store/index.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

declare module '#app' {
    interface NuxtApp {
        $user(): User | null;
        $isGranted(area?: PermissionAreas, locale?: LocaleCode | '*' | null): boolean;
        $multiIsGranted(areas: PermissionAreas[], locale?: LocaleCode | '*' | null): boolean;
        $accounts(): Promise<void>;
        $setToken(token: string | null): Promise<void>;
        $removeToken(username?: string | null): Promise<void>;
    }
}

declare module 'vue' {
    interface ComponentCustomProperties {
        $user(): User | null;
        $isGranted(area?: PermissionAreas, locale?: LocaleCode | '*' | null): boolean;
        $multiIsGranted(areas: PermissionAreas[], locale?: LocaleCode | '*' | null): boolean;
        $accounts(): Promise<void>;
        $setToken(token: string | null): Promise<void>;
        $removeToken(username?: string | null): Promise<void>;
    }
}

export default defineNuxtPlugin(async (nuxtApp) => {
    const config = useConfig();
    const store = useMainStore(nuxtApp.$pinia as Pinia);

    const tokenCookie = useCookie('token', longtimeCookieSetting);
    watch(tokenCookie, (a, b) => {
        console.log('token cookie changed', a, b);
    });
    console.log('setup', tokenCookie.value, document?.cookie, store.token);
    if (tokenCookie.value) {
        await store.setToken(tokenCookie.value);
        if (!store.token) {
            tokenCookie.value = null;
        }
    }

    const user = () => store.user;
    const isGranted = (
        area: PermissionAreas = PermissionAreas.Null,
        locale: LocaleCode | '*' | null = null,
    ): boolean => {
        return !!store.user &&
            !!store.user.authenticated &&
            isGrantedForUser(store.user, locale || config.locale, area)
        ;
    };

    const multiIsGranted = (areas: PermissionAreas[], locale: LocaleCode | '*' | null = null): boolean => {
        return areas.some((area) => isGranted(area, locale));
    };

    const getAccounts = async (fallback: string | null = null): Promise<Record<string, Account>> => {
        const tokens = (window.localStorage.getItem('account-tokens') || fallback || '').split('|').filter((x) => !!x);
        const accounts: Record<string, Account> = {};
        for (const token of tokens) {
            const account = await parseUserJwt(token, config.locale);
            if (account !== null && account.username && account.authenticated) {
                accounts[account.username] = { token, account };
            }
        }
        console.log('getAccounts', fallback, localStorage.getItem('account-tokens'), accounts, tokenCookie.value, document?.cookie, store.token);
        return accounts;
    };
    const saveAccounts = (accounts: Record<string, Account>): void => {
        store.setAccounts(accounts);
        console.log('saveAccounts', accounts, localStorage.getItem('account-tokens'));
        console.trace();
        window.localStorage.setItem('account-tokens', Object.values(accounts).map((x) => x.token)
            .join('|'));
        console.log('saveAccounts, done', accounts, localStorage.getItem('account-tokens'));
    };

    const accounts = async (): Promise<void> => {
        saveAccounts(await getAccounts(store.token));
    };
    const setToken = async (token: string | null): Promise<void> => {
        const accounts = await getAccounts();

        const usernameBefore = store.user?.username;

        tokenCookie.value = token;
        await store.setToken(token);
        if (store.user !== null && store.token !== null) {
            if (store.user.username && store.user.authenticated) {
                accounts[store.user.username] = { token: store.token, account: store.user };
            }
        } else {
            tokenCookie.value = null;
        }
        saveAccounts(accounts);

        const usernameAfter = store.user?.username;

        if (usernameBefore !== usernameAfter) {
            const bc = new BroadcastChannel('account_switch');
            bc.postMessage(usernameAfter);
            bc.close();
        }
    };
    const removeToken = async (username: string | null = null): Promise<void> => {
        const accounts = await getAccounts();
        console.log('removeToken', username, accounts, toRaw(store.user), localStorage.getItem('account-tokens'), tokenCookie.value, document?.cookie, store.token);
        console.trace();

        if (store.user) {
            delete accounts[username || store.user.username];
        }
        if (!username) {
            if (Object.keys(accounts).length === 0) {
                await store.setToken(null);
                tokenCookie.value = null;
                console.log('removeToken, set cookie', tokenCookie.value, document?.cookie, store.token);
            } else {
                await store.setToken(Object.values(accounts)[0].token);
                tokenCookie.value = store.token;
            }
        }
        console.log('removeToken, saving', accounts, toRaw(store.user), localStorage.getItem('account-tokens'), tokenCookie.value, document?.cookie, store.token);
        saveAccounts(accounts);
        console.log('removeToken, done', toRaw(store.user), localStorage.getItem('account-tokens'), tokenCookie.value, document?.cookie, store.token);
    };
    return {
        provide: {
            user,
            isGranted,
            multiIsGranted,
            accounts,
            setToken,
            removeToken,
        },
    };
});
