import Vue from 'vue';
import type { NuxtRuntimeConfig } from '@nuxt/types/config/runtime';
import type { Store } from 'vuex';
import { Translator } from '../src/translator.js';
import { buildDict } from '../src/helpers.ts';
import { DateTime, Settings } from 'luxon';
import { decodeTime } from 'ulid';
import type { Pronoun } from '../src/classes.ts';
import type { LocaleDescription } from '../locale/locales.ts';
import type { RootState } from '../store/index.ts';

import translations from '../data/translations.suml';
import baseTranslations from '../locale/_base/translations.suml';

declare global {
    interface Window {
        fusetag: any;
    }
}

declare module 'vue/types/vue' {
    interface Vue {
        // properties from other dependencies
        router: any;
        $cookies: any;

        $config: NuxtRuntimeConfig;
        $eventHub: Vue;
        $base: string;
        $translator: Translator;
        $t(key: string, params?: Record<string, string>, warn?: boolean): string;
        $te(key: string, fallback?: boolean): boolean;
        $translateForPronoun(str: string, pronoun: Pronoun): string;
        $locales: Record<string, LocaleDescription>;
        $loadScript(name: string, src: string): Promise<unknown>;
    }
}

export default ({ app, store }: { app: Vue, store: Store<RootState> }): void => {
    Vue.prototype.$eventHub = new Vue();

    Vue.prototype.$base = process.env.BASE_URL;

    const translator = new Translator(translations, baseTranslations, app.$config);
    Vue.prototype.$translator = translator;
    app.$translator = translator; // it should be accessible like this from the previous line, but for some reason it's not, hence this ugly workaround
    Vue.prototype.$t = (key: string, params = {}, warn = false): string => translator.translate(key, params, warn);
    Vue.prototype.$te = (key: string, fallback = false): boolean => {
        if (translator.has(key)) {
            return true;
        }
        if (fallback && translator.hasFallback(key)) {
            return true;
        }
        return false;
    };
    Vue.prototype.$translateForPronoun = (str: string, pronoun: Pronoun): string => {
        let translation = translator.translate(`flags.${str.replace(/ /g, '_').replace(/'/g, '*')}`, {}, false) || str;
        if (pronoun) {
            translation = pronoun.format(translation);
        }
        return translation;
    };

    Vue.prototype.$locales = buildDict(function* () {
        if (app.$config.locale !== '_') {
            yield [app.$config.locale, process.env.LOCALES![app.$config.locale]];
        }
        for (const [locale, localeDescription] of Object.entries(process.env.LOCALES!)) {
            if (locale !== app.$config.locale) {
                yield [locale, localeDescription];
            }
        }
    });

    store.commit('setSpelling', app.$cookies.get('spelling'));
    store.commit('restoreTranslations', app.$cookies.get('translations'));
    if (app.$cookies.get('translationModeVisible')) {
        store.commit('showTranslationMode');
    }

    Vue.prototype.$loadScript = (name: string, src: string, nonce: string | undefined = undefined) => {
        if (!process.client || document.querySelectorAll(`script.${name}-script`).length > 0) {
            return new Promise((resolve) => {
                resolve(null);
            });
        }

        let resolveFn: ((this: GlobalEventHandlers, event: Event) => any) | null = null;
        let rejectFn: OnErrorEventHandler = null;
        const promise = new Promise((resolve, reject) => {
            resolveFn = resolve;
            rejectFn = reject;
        });

        const s = document.createElement('script');
        s.setAttribute('src', src);
        if (nonce) {
            s.setAttribute('nonce', nonce);
        }
        s.classList.add(`${name}-script`);
        s.onload = resolveFn;
        s.onerror = rejectFn;
        document.body.appendChild(s);

        return promise;
    };

    try {
        Settings.defaultLocale = app.$config.intlLocale || app.$config.locale;
        DateTime.now().toFormat('y-MM-dd HH:mm'); // test if locale is supported by luxon
    } catch {
        Settings.defaultLocale = 'en';
    }

    Vue.prototype.$datetime = (timestamp: number): string => {
        const dt = DateTime.fromSeconds(timestamp);
        return dt.toFormat('y-MM-dd HH:mm');
    };

    Vue.prototype.$ulidTime = (ulid: string): number => {
        return decodeTime(ulid) / 1000;
    };

    app.router.afterEach(() => {
        if (typeof window !== 'undefined' && window.fusetag && window.fusetag.pageInit) {
            window.fusetag.pageInit();
        }
    });
};
