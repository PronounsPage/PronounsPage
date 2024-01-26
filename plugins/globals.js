import Vue from 'vue';
import { Translator } from '../src/translator.js';
import config from '../data/config.suml';
import { buildDict } from '../src/helpers.js';
import { DateTime, Settings } from 'luxon';
import { decodeTime } from 'ulid';

import translations from '../data/translations.suml';
import baseTranslations from '../locale/_base/translations.suml';

export default ({ app, store }) => {
    Vue.prototype.$eventHub = new Vue();

    Vue.prototype.$base = process.env.BASE_URL;

    const translator = new Translator(translations, baseTranslations, config);
    Vue.prototype.$translator = translator;
    Vue.prototype.$t = (key, params = {}, warn = false) => translator.translate(key, params, warn);
    Vue.prototype.$te = (key, fallback = false) => {
        if (translator.has(key)) {
            return true;
        }
        if (fallback && translator.hasFallback(key)) {
            return true;
        }
        return false;
    };
    Vue.prototype.$translateForPronoun = (str, pronoun) => {
        let translation = translator.translate(`flags.${str.replace(/ /g, '_').replace(/'/g, '*')}`, {}, false) || str;
        if (pronoun) {
            translation = pronoun.format(translation);
        }
        return translation;
    };

    Vue.prototype.config = config;

    Vue.prototype.locales = buildDict(function* () {
        if (config.locale !== '_') {
            yield [config.locale, process.env.LOCALES[config.locale]];
        }
        for (const l in process.env.LOCALES) {
            if (process.env.LOCALES.hasOwnProperty(l) && l !== config.locale) {
                yield [l, process.env.LOCALES[l]];
            }
        }
    });

    store.commit('setSpelling', app.$cookies.get('spelling'));
    store.commit('restoreTranslations', app.$cookies.get('translations'));
    if (app.$cookies.get('translationModeVisible')) {
        store.commit('showTranslationMode');
    }

    Vue.prototype.buildImageUrl = (imageId, size) => `${process.env.CLOUDFRONT}/images/${imageId}-${size}.png`;

    Vue.prototype.$loadScript = (name, src) => {
        if (!process.client || document.querySelectorAll(`script.${name}-script`).length > 0) {
            return new Promise((resolve) => {
                resolve();
            });
        }

        let resolveFn; let rejectFn;
        const promise = new Promise((resolve, reject) => {
            resolveFn = resolve;
            rejectFn = reject;
        });

        const s = document.createElement('script');
        s.setAttribute('src', src);
        s.classList.add(`${name}-script`);
        s.onload = resolveFn;
        s.onerror = rejectFn;
        document.body.appendChild(s);

        return promise;
    };

    try {
        Settings.defaultLocale = config.intlLocale || config.locale;
        DateTime.now().toFormat('y-MM-dd HH:mm'); // test if locale is supported by luxon
    } catch {
        Settings.defaultLocale = 'en';
    }

    Vue.prototype.$datetime = (timestamp) => {
        const dt = DateTime.fromSeconds(timestamp);
        return dt.toFormat('y-MM-dd HH:mm');
    };

    Vue.prototype.$ulidTime = (ulid) => {
        return decodeTime(ulid) / 1000;
    };

    app.router.afterEach(() => {
        if (typeof window !== 'undefined' && window.fusetag && window.fusetag.pageInit) {
            window.fusetag.pageInit();
        }
    });
};
