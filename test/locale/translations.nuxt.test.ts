import type { SyncExpectationResult, MatcherState } from '@vitest/expect';
import { parseMessage, visit } from 'messageformat';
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

function listTranslations(translator: Translator): { key: string; value: string }[] {
    return deepListKeys(translator.translations)
        .map((key) => {
            const value = deepGet(translator.translations, key) as string | string[];
            return { key, value: translator.buildMessageFormatSource(value) };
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
        for (const { key, value } of listTranslations(translator)) {
            expect(value).toBeValidMessageFormat2Syntax(key);
        }
    });

    test('contain valid internal links', async () => {
        const routes = await routerOptions.routes!(global.originalRoutes) as RouteRecordRaw[];
        const paths = routes.filter((route) => route.name !== 'path').map((route) => pathToRegexp(route.path));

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

