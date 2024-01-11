import { deepGet } from './helpers.js';
import translations from '../data/translations.suml';
import baseTranslations from '../locale/_base/translations.suml';
import expectedTranslations from '../locale/expectedTranslations.js';

class Translator {
    constructor(translations, baseTranslations, expectedTranslations) {
        this.translations = translations;
        this.baseTranslations = baseTranslations;
        this.expectedTranslations = expectedTranslations;
    }

    translate(key, params = {}, warn = false) {
        return this.applyParams(
            this.get(key, warn),
            params,
        );
    }

    get(key, warn = false, base = false, useFallback = true) {
        const translations = base ? this.baseTranslations : this.translations;
        const value = deepGet(translations, key);
        if (value === undefined) {
            if (warn) {
                console.error(`Cannot find translation: ${key}`);
            }
            if (!base && useFallback) {
                return this.get(key, warn, true);
            }
        }
        return value;
    }

    has(key) {
        return this.get(key, false, false, false) !== undefined;
    }

    hasFallback(key) {
        return this.get(key, false, true, false) !== undefined;
    }

    applyParams(value, params = {}) {
        if (!value) {
            return value;
        }
        for (const k in params) {
            if (params.hasOwnProperty(k)) {
                value = Array.isArray(value)
                    ? value.map((v) => v.replace(new RegExp(`%${k}%`, 'g'), params[k]))
                    : value.replace(new RegExp(`%${k}%`, 'g'), params[k]);
            }
        }
        return value;
    }

    listMissingTranslations() {
        return this.expectedTranslations.filter((k) => !this.has(k));
    }
}

export default new Translator(translations, baseTranslations, expectedTranslations);
