import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import pathToRegexp from 'path-to-regexp';

import { loadSumlFromBase } from '../../server/loader.ts';
import allLocales from '../../locale/locales.ts';
import { deepGet, deepListKeys } from '../../src/helpers.ts';

const baseTranslations = loadSumlFromBase('locale/_base/translations');
const typeFlexibleKeys = new Set(['home.generator.alt']);

function specificTypeOf(value) {
    if (typeof value === 'object') {
        if (value === null) {
            return null;
        } else if (Array.isArray(value)) {
            return 'array';
        } else {
            return 'object';
        }
    } else {
        return typeof value;
    }
}

function toMatchBaseTranslationsSchema(actual) {
    const messages = recursivelyValidateSchema(actual, baseTranslations);
    if (messages.length > 0) {
        return {
            message: () => `expected translations to match schema of base translations\n\n${messages.join('\n')}`,
            pass: false,
        };
    } else {
        return {
            message: () => 'expected translations to mismatch schema of base translations',
            pass: true,
        };
    }
}

function recursivelyValidateSchema(actual, base, parentKey = '') {
    const messages = [];
    for (const [property, value] of Object.entries(actual)) {
        const key = parentKey ? `${parentKey}.${property}` : property;
        if (base[property] === undefined || base[property] === null) {
            continue;
        }
        if (value !== null && !typeFlexibleKeys.has(key) && specificTypeOf(value) !== specificTypeOf(base[property])) {
            messages.push(`${key} has type ${specificTypeOf(value)}, expected ${specificTypeOf(base[property])}`);
        }
        if (specificTypeOf(value) === 'object') {
            messages.push(...recursivelyValidateSchema(value, base[property], key));
        }
    }
    return messages;
}

function toBeValidPath(actual, paths, key) {
    const encoded = encodeURI(actual);
    const pass = paths.some((matcher) => encoded.match(matcher));
    if (pass) {
        return {
            message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                'to not be a known internal link',
            pass: true,
        };
    } else {
        return {
            message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                'to be a known internal link',
            pass: false,
        };
    }
}

const pathRegex = /\{(\/[^}]+?)(?:#[^}]+)?=[^}]+\}/g;

describe.each(allLocales)('translations for $code', ({ code, published }) => {
    const config = loadSumlFromBase(`locale/${code}/config`);
    const translations = loadSumlFromBase(`locale/${code}/translations`);

    beforeEach(() => {
        jest.unstable_mockModule('../../server/loader.js', () => {
            return {
                loadSuml(name) {
                    if (name === 'config') {
                        return config;
                    } else if (name === 'translations') {
                        return translations;
                    }
                },
            };
        });
    });

    afterEach(() => {
        jest.resetModules();
    });

    test('match schema of base translations', () => {
        expect(translations).toMatchBaseTranslationSchema();
    });

    test('contain valid internal links', async () => {
        if (!published) {
            // unpublished versions are ignored for now because they have a lot of errors
            return;
        }

        // use query string to force reload
        const { default: nuxtConfig } = await import(`../../nuxt.config.js?${code}`);

        const routes = [];
        nuxtConfig.router.extendRoutes(routes, () => null);
        const paths = routes.filter((route) => route.name !== 'all').map((route) => pathToRegexp(route.path));

        for (const key of deepListKeys(translations)) {
            const translation = deepGet(translations, key);
            if (typeof translation !== 'string') {
                continue;
            }
            for (const match of translation.matchAll(pathRegex)) {
                expect(match[1]).toBeValidPath(paths, key);
            }
        }
    });
});

expect.extend({ toMatchBaseTranslationSchema: toMatchBaseTranslationsSchema, toBeValidPath });
