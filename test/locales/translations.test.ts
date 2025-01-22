// @vitest-environment nuxt

import type { NuxtPage } from '@nuxt/schema';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import type { SyncExpectationResult, MatcherState } from '@vitest/expect';
import pathToRegexp from 'path-to-regexp';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';

import routerOptions from '~/app/router.options.ts';
import type { Config } from '~/locale/config.ts';
import allLocales from '~/locale/locales.ts';
import type { Translations } from '~/locale/translations.ts';
import { loadSumlFromBase } from '~/server/loader.ts';
import { deepGet, deepListKeys } from '~/src/helpers.ts';

const baseTranslations = loadSumlFromBase('locale/_base/translations') as Translations;
const typeFlexibleKeys = new Set(['home.generator.alt']);

interface CustomMatchers<R> {
    toMatchBaseTranslationSchema(): R;
    toBeValidPath(paths: RegExp[], key: string): R;
}

declare module 'vitest' {
    interface Assertion<T> extends CustomMatchers<T> {}
}

function specificTypeOf(value: unknown): string | null {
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

function toMatchBaseTranslationSchema(actual: Translations): SyncExpectationResult {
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

function recursivelyValidateSchema(actual: Translations, base: Translations, parentKey: string = ''): string[] {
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
            messages.push(...recursivelyValidateSchema(value as Translations, base[property] as Translations, key));
        }
    }
    return messages;
}

function toBeValidPath(this: MatcherState, actual: string, paths: RegExp[], key: string): SyncExpectationResult {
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

const { useConfigMock } = vi.hoisted(() => ({
    useConfigMock: vi.fn().mockImplementation(() => null),
}));

mockNuxtImport('useConfig', () => useConfigMock);

const pathRegex = /\{(\/[^}]+?)(?:#[^}]+)?=[^}]+\}/g;

describe.each(allLocales)('translations for $code', ({ code, published }) => {
    const config = loadSumlFromBase(`locale/${code}/config`) as Config;
    const translations = loadSumlFromBase(`locale/${code}/translations`) as Translations;

    beforeAll(() => {
        // for router.options.ts
        useConfigMock.mockImplementation(() => config);
        // for pages:extend hook in nuxt.config.ts
        vi.doMock('../../server/loader.ts', () => {
            return {
                loadSuml(name: string): unknown {
                    if (name === 'config') {
                        return config;
                    } else if (name === 'translations') {
                        return translations;
                    }
                },
            };
        });
    });

    test('match schema of base translations', () => {
        expect(translations).toMatchBaseTranslationSchema();
    });

    test('contain valid internal links', async () => {
        if (!published) {
            // unpublished versions are ignored for now because they have a lot of errors
            return;
        }

        vi.resetModules();
        const { default: extendPages } = await import('../../hooks/pages-extend.ts');

        const baseRoutes = routerOptions.routes!(global.originalRoutes) as RouteRecordRaw[];
        const extendedRoutes: NuxtPage[] = [];

        extendPages(config)(extendedRoutes);

        const routes = [...baseRoutes, ...extendedRoutes];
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

    test('pronouns.ask.header contains translations for every config.pronouns.ask.routes', () => {
        if (config.pronouns.ask) {
            expect(Object.keys(deepGet(translations, 'pronouns.ask.header') ?? {})).toEqual(config.pronouns.ask.routes);
        }
    });
    test('pronouns.ask.short contains translations for every config.pronouns.ask.routes', () => {
        if (config.pronouns.ask) {
            expect(Object.keys(deepGet(translations, 'pronouns.ask.short') ?? {})).toEqual(config.pronouns.ask.routes);
        }
    });
});

expect.extend({ toMatchBaseTranslationSchema, toBeValidPath });
