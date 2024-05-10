import type { JwtPayload } from 'jsonwebtoken';
import { defineNuxtPlugin } from 'nuxt/app';
import { isGrantedForUser, parseUserJwt } from '../src/helpers.ts';
import { longtimeCookieSetting } from '../src/cookieSettings.ts';
import type { User } from '../src/user.ts';
import useConfig from '../composables/useConfig.ts';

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
    const config = useConfig();

    const token = nuxtApp.$cookies.get('token');
    if (token) {
        store.commit('setToken', token);
        if (!store.state.token) {
            nuxtApp.$cookies.removeAll();
        }
    }

    const user = () => store.state.user;
    const isGranted = (area = '', locale = null): boolean => {
        return !!store.state.user &&
            !!store.state.user.authenticated &&
            isGrantedForUser(store.state.user, locale || config.locale, area)
        ;
    };

    const getAccounts = (fallback: string | null = null): Record<string, JwtPayload> => {
        const tokens = (window.localStorage.getItem('account-tokens') || fallback || '').split('|').filter((x) => !!x);
        const accounts: Record<string, JwtPayload> = {};
        for (const token of tokens) {
            const account = parseUserJwt(token);
            if (account !== null && typeof account !== 'string' && account.username && account.authenticated) {
                accounts[account.username] = { token, account };
            }
        }
        return accounts;
    };
    const saveAccounts = (accounts: Record<string, JwtPayload>): void => {
        store.commit('setAccounts', accounts);
        window.localStorage.setItem('account-tokens', Object.values(accounts).map((x) => x.token)
            .join('|'));
    };

    const accounts = (): void => {
        saveAccounts(getAccounts(store.state.token));
    };
    const setToken = (token: string): void => {
        const accounts = getAccounts();

        const usernameBefore = store.state.user?.username;

        store.commit('setToken', token);
        if (token) {
            const account = parseUserJwt(token) as JwtPayload;
            if (account.username && account.authenticated) {
                accounts[account.username] = { token, account };
            }
            app.$cookies.set('token', store.state.token, longtimeCookieSetting);
        } else {
            app.$cookies.remove('token');
        }
        saveAccounts(accounts);

        const usernameAfter = store.state.user?.username;

        if (usernameBefore !== usernameAfter) {
            const bc = new BroadcastChannel('account_switch');
            bc.postMessage(usernameAfter);
            bc.close();
        }
    };
    const removeToken = (username: string | null = null): void => {
        const accounts = getAccounts();

        if (store.state.user) {
            delete accounts[username || store.state.user.username];
        }
        if (!username) {
            if (Object.keys(accounts).length === 0) {
                store.commit('setToken', null);
                app.$cookies.removeAll();
            } else {
                store.commit('setToken', Object.values(accounts)[0].token);
                app.$cookies.set('token', store.state.token, longtimeCookieSetting);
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
