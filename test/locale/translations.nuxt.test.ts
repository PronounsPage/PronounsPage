import { parseMessage, visit } from 'messageformat';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import { parsePronounGroups, parsePronouns } from '#shared/buildPronoun.ts';
import { deepGet, deepListKeys } from '#shared/helpers.ts';
import { Translator } from '#shared/translations/translator.ts';
import routerOptions from '~/router.options.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import type { PronounData } from '~~/locale/data.ts';
import locales from '~~/locale/locales.ts';
import type { Translations } from '~~/locale/translations.ts';
import { loadSuml, loadTsv } from '~~/server/loader.ts';

process.on('uncaughtException', (err) => {
    if (
        err instanceof RangeError &&
        err.message.includes('Maximum call stack size exceeded')
    ) {
        // swallow it
        return;
    }
    throw err;
});

const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');

function listTranslations(translator: Translator): { key: string; value: string }[] {
    return deepListKeys(translator.translations)
        .map((key) => {
            const value = deepGet(translator.translations, key) as string | string[];
            return { key, value: translator.buildMessageFormatSource(value) };
        });
}

const getVariantLiteralKeys = (source: unknown): string[] => {
    if (typeof source !== 'string') {
        return [];
    }
    const message = parseMessage(source);
    const keys: string[] = [];
    visit(message, {
        variant(variant) {
            keys.push(...variant.keys.filter((key) => key.type !== '*').map((key) => key.value));
        },
    });
    return keys;
};

vi.mock('~/src/data.ts');
vi.mocked(loadConfig).mockImplementation(async () => await loadSuml<Config>('locale/_base/config.suml'));

const codes = ['_base', ...locales.map((locale) => locale.code)];

describe.each(codes)('translations for $0', async (code) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const translations = await loadSuml<Translations>(`locale/${code}/translations.suml`);
    const translator = new Translator(translations, baseTranslations, config);
    const pronouns = parsePronouns(config, await loadTsv<PronounData<string>>(`locale/${code}/pronouns/pronouns.tsv`));
    const pronounGroups = parsePronounGroups(await loadTsv(`locale/${code}/pronouns/pronounGroups.tsv`));

    beforeAll(() => {
        // for router.options.ts
        vi.mocked(loadConfig).mockImplementation(async () => config);
    });

    test('match schema of base translations', () => {
        expect(translations).toMatchBaseTranslationSchema();
    });

    test('contain valid MessageFormat 2 syntax', () => {
        for (const { key, value } of listTranslations(translator)) {
            expect(value).toBeValidMessageFormat2Syntax(key);
        }
    });

    test('contain valid internal links', async () => {
        const routes = await routerOptions.routes!(global.originalRoutes);
        const router = createRouter({ routes, history: createMemoryHistory() });

        for (const { key, value } of listTranslations(translator)) {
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
                            expect(match[1]).toBeValidPath(router, config, translator, pronouns, key);
                        }
                    }
                },
            });
        }
    });

    test('pronouns.any.group.short contains variants for pronoun groups', () => {
        if (config.pronouns.any) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.any.group.short'));
            expect(pronounGroups.map((group) => group.key)).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.null.header contains translations for every config.pronouns.null.routes', () => {
        if (config.pronouns.null) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.null.header'));
            expect(config.pronouns.null.routes).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.null.short contains translations for every config.pronouns.null.routes', () => {
        if (config.pronouns.null) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.null.short'));
            expect(config.pronouns.null.routes).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.mirror.header contains translations for every config.pronouns.mirror.routes', () => {
        if (config.pronouns.mirror) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.mirror.header'));
            expect(config.pronouns.mirror.routes).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.mirror.short contains translations for every config.pronouns.mirror.routes', () => {
        if (config.pronouns.mirror) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.mirror.short'));
            expect(config.pronouns.mirror.routes).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.ask.header contains translations for every config.pronouns.ask.routes', () => {
        if (config.pronouns.ask) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.ask.header'));
            expect(config.pronouns.ask.routes).toEqual(expect.arrayContaining(keys));
        }
    });
    test('pronouns.ask.short contains translations for every config.pronouns.ask.routes', () => {
        if (config.pronouns.ask) {
            const keys = getVariantLiteralKeys(deepGet(translations, 'pronouns.ask.short'));
            expect(config.pronouns.ask.routes).toEqual(expect.arrayContaining(keys));
        }
    });
});
