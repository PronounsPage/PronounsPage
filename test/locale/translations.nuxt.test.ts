import type { SyncExpectationResult, MatcherState } from '@vitest/expect';
import { parseMessage, validate, visit } from 'messageformat';
import pathToRegexp from 'path-to-regexp';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';

import { buildPronoun, parsePronouns } from '#shared/buildPronoun.ts';
import type { Pronoun } from '#shared/classes.ts';
import { deepGet, deepListKeys } from '#shared/helpers.ts';
import { Translator } from '#shared/translations/translator.ts';
import routerOptions from '~/router.options.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import type { PronounData } from '~~/locale/data.ts';
import locales from '~~/locale/locales.ts';
import type { Translations } from '~~/locale/translations.ts';
import { loadSuml, loadTsv } from '~~/server/loader.ts';

const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');
const typeFlexibleKeys = new Set(['home.generator.alt']);

interface CustomMatchers<R> {
    toMatchBaseTranslationSchema(): R;
    toBeValidMessageFormat2Syntax(key: string): R;
    toBeValidPath(
        paths: RegExp[],
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string
    ): R;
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
        const baseValue = base[property];
        if (baseValue === undefined || baseValue === null || value === null) {
            continue;
        }
        if (!typeFlexibleKeys.has(key) && specificTypeOf(value) !== specificTypeOf(baseValue)) {
            messages.push(`${key} has type ${specificTypeOf(value)}, expected ${specificTypeOf(baseValue)}`);
        }
        if (typeof value === 'object' && !Array.isArray(value) && typeof baseValue === 'object' && !Array.isArray(baseValue)) {
            messages.push(...recursivelyValidateSchema(value, baseValue, key));
        }
    }
    return messages;
}

function toBeValidMessageFormat2Syntax(this: MatcherState, actual: string, key: string): SyncExpectationResult {
    let error = undefined;
    try {
        const message = parseMessage(actual);
        validate(message);
    } catch (caughtError) {
        error = caughtError;
    }
    if (error === undefined) {
        return {
            message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                'to be invalid MessageFormat 2 syntax',
            pass: true,
        };
    } else {
        return {
            message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                `to be valid MessageFormat 2 syntax: ${error}`,
            pass: false,
        };
    }
}

function toBeValidPath(
    this: MatcherState,
    actual: string,
    paths: RegExp[],
    config: Config,
    translator: Translator,
    pronouns: Record<string, Pronoun>,
    key: string,
): SyncExpectationResult {
    const encoded = encodeURI(actual);
    const pass = paths.some((matcher) => encoded.match(matcher)) ||
        buildPronoun(pronouns, actual.substring(1), config, translator) !== null;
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

function listTranslations(translations: Translations): { key: string; value: string }[] {
    return deepListKeys(translations)
        .map((key) => {
            let value = deepGet(translations, key) as string | string[];
            if (Array.isArray(value)) {
                value = value.map((item) => `{#item}${item}{/item}`).join('');
            }
            return { key, value };
        });
}

vi.mock('~/src/data.ts');

const codes = ['_base', ...locales.map((locale) => locale.code)];

describe.each(codes)('translations for $0', async (code) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const translations = await loadSuml<Translations>(`locale/${code}/translations.suml`);
    const translator = new Translator(translations, baseTranslations, config);
    const pronouns = parsePronouns(config, await loadTsv<PronounData<string>>(`locale/${code}/pronouns/pronouns.tsv`));

    beforeAll(() => {
        // for router.options.ts
        vi.mocked(loadConfig).mockImplementation(async () => config);
    });

    test('match schema of base translations', () => {
        expect(translations).toMatchBaseTranslationSchema();
    });

    test('contain valid MessageFormat 2 syntax', () => {
        for (const { key, value } of listTranslations(translations)) {
            expect(value).toBeValidMessageFormat2Syntax(key);
        }
    });

    test('contain valid internal links', async () => {
        const routes = await routerOptions.routes!(global.originalRoutes) as RouteRecordRaw[];
        const paths = routes.filter((route) => route.name !== 'path').map((route) => pathToRegexp(route.path));

        for (const { key, value } of listTranslations(translations)) {
            const message = parseMessage(value);
            visit(message, {
                markup(markup) {
                    if (markup.kind === 'open' && markup.name === 'link') {
                        if (markup.options?.to === undefined) {
                            throw new Error(`${key}: to option of ${JSON.stringify(markup)} must be defined`);
                        }
                        if (markup.options.to.type === 'variable') {
                            return;
                        }
                        const match = markup.options.to.value.match(/^(\/.+?)(?:\?.+)?(?:#.+)?$/);
                        if (match) {
                            expect(match[1]).toBeValidPath(paths, config, translator, pronouns, key);
                        }
                    }
                },
            });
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

expect.extend({ toMatchBaseTranslationSchema, toBeValidPath, toBeValidMessageFormat2Syntax });
