import type { JwtPayload } from 'jsonwebtoken';
import { defineNuxtPlugin, useCookie, useRuntimeConfig } from 'nuxt/app';
import type { Pinia } from 'pinia';
import { isGrantedForUser, parseUserJwt } from '../src/helpers.ts';
import { longtimeCookieSetting } from '../src/cookieSettings.ts';
import type { User } from '../src/user.ts';
import useConfig from '../composables/useConfig.ts';
import { useMainStore } from '../store/index.ts';

declare module 'vue' {
    interface ComponentCustomProperties {
        $user(): User | null;
        $isGranted(area?: string, locale?: string | null): boolean;
        $accounts(): void;
        $setToken(token: string): void;
        $removeToken(username?: string | null): void;
    }
}

export default defineNuxtPlugin((nuxtApp) => {
    const runtimeConfig = useRuntimeConfig();
    const config = useConfig();
    const store = useMainStore(nuxtApp.$pinia as Pinia);

    const tokenCookie = useCookie('token', longtimeCookieSetting);
    if (tokenCookie.value) {
        store.setToken(tokenCookie.value);
        if (!store.token) {
            tokenCookie.value = null;
        }
    }

    const user = () => store.user;
    const isGranted = (area = '', locale = null): boolean => {
        return !!store.user &&
            !!store.user.authenticated &&
            isGrantedForUser(store.user, locale || config.locale, area)
        ;
    };

    const getAccounts = (fallback: string | null = null): Record<string, JwtPayload> => {
        const tokens = (window.localStorage.getItem('account-tokens') || fallback || '').split('|').filter((x) => !!x);
        const accounts: Record<string, JwtPayload> = {};
        for (const token of tokens) {
            const account = parseUserJwt(token, runtimeConfig.public.publicKey, runtimeConfig.public.allLocalesUrls);
            if (account !== null && typeof account !== 'string' && account.username && account.authenticated) {
                accounts[account.username] = { token, account };
            }
        }
        return accounts;
    };
    const saveAccounts = (accounts: Record<string, JwtPayload>): void => {
        store.setAccounts(accounts);
        window.localStorage.setItem('account-tokens', Object.values(accounts).map((x) => x.token)
            .join('|'));
    };

    const accounts = (): void => {
        saveAccounts(getAccounts(store.token));
    };
    const setToken = (token: string): void => {
        const accounts = getAccounts();

        const usernameBefore = store.user?.username;

        store.setToken(token);
        if (token) {
            const account = parseUserJwt(token, runtimeConfig.public.publicKey, runtimeConfig.public.allLocalesUrls) as JwtPayload;
            if (account.username && account.authenticated) {
                accounts[account.username] = { token, account };
            }
            tokenCookie.value = store.token;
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
    const removeToken = (username: string | null = null): void => {
        const accounts = getAccounts();

        if (store.user) {
            delete accounts[username || store.user.username];
        }
        if (!username) {
            if (Object.keys(accounts).length === 0) {
                store.setToken(null);
                tokenCookie.value = null;
            } else {
                store.setToken(Object.values(accounts)[0].token);
                tokenCookie.value = store.token;
            }
        }
        saveAccounts(accounts);
    };
    return {
        provide: {
            user,
            isGranted,
            accounts,
            setToken,
            removeToken,
        },
    };
});
