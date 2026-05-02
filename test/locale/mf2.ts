import { parseMessage, visit } from 'messageformat';
import { beforeAll, expect, test, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import { loadSuml, loadTsv } from '#server/loader.ts';
import { parseStems } from '#shared/language/examples.ts';
import { availableNumeri } from '#shared/nouns';
import type { NounsData } from '#shared/nouns';
import { parsePronouns } from '#shared/pronouns/buildPronoun.ts';
import { Translator } from '#shared/translations/translator.ts';
import routerOptions from '~/router.options.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import type { PronounData } from '~~/locale/data.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import type { Translations } from '~~/locale/translations.ts';

interface MarkupOptions {
    required?: string[];
    optional?: string[];
}

const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');

export const testValidMessageFormat2 = async <T extends { key: string } & Partial<Record<V, string | string[]>>, V extends keyof T & string>(
    items: T[],
    valueKeys: V[],
    locale: LocaleCode | '_base',
    displayValueKey = true,
) => {
    const config = await loadSuml<Config>(`locale/${locale}/config.suml`);
    const translations = await loadSuml<Translations>(`locale/${locale}/translations.suml`);
    const translator = new Translator(translations, baseTranslations, config);
    const pronouns = parsePronouns(config, await loadTsv<PronounData<string>>(`locale/${locale}/pronouns/pronouns.tsv`));
    let nounsData: NounsData | undefined;
    try {
        nounsData = await loadSuml<NounsData>(`locale/${locale}/nouns/nounsData.suml`);
    } catch (error) {
        nounsData = undefined;
    }
    const nounConventions = nounsData?.conventions ?? {};

    beforeAll(() => {
        // for router.options.ts
        vi.mocked(loadConfig).mockImplementation(async () => config);
    });

    const makeKey = (item: T, valueKey: string) => displayValueKey ? `${item.key}.${valueKey}` : item.key;

    const iterate = () => {
        return items.flatMap((item) => {
            return valueKeys.flatMap((valueKey) => {
                const value = item[valueKey];
                if (!value) {
                    return [];
                }
                if (typeof value === 'string') {
                    return [{ key: makeKey(item, valueKey), value }];
                }
                return value.map((innerValue, index) => ({ key: makeKey(item, `${valueKey}.${index}`), value: innerValue }));
            });
        });
    };

    test('contain valid MessageFormat 2 syntax', () => {
        for (const { key, value } of iterate()) {
            expect(value).toBeValidMessageFormat2Syntax(key);
        }
    });

    test('contain known markup', () => {
        const standaloneMarkups: Record<string, MarkupOptions> = {
            break: {},
            icon: { required: ['name'] },
            morpheme: { required: ['name'], optional: ['capitalise'] },
            noun: { required: ['stems', 'class', 'case', 'numerus'] },
        };

        const nestingMarkups: Record<string, MarkupOptions> = {
            link: { required: ['to'] },
            item: {},
            italics: {},
            bold: {},
            code: {},
            underline: {},
            kbd: {},
            small: {},
        };

        for (const { key, value } of iterate()) {
            const message = parseMessage(value);
            visit(message, {
                markup(markup) {
                    const actualOptions = Object.keys(markup.options ?? {});
                    let markups;
                    let kind;
                    if (markup.kind === 'standalone') {
                        markups = standaloneMarkups;
                        kind = 'standalone';
                    } else if (markup.kind === 'open') {
                        markups = nestingMarkups;
                        kind = 'nested';
                    } else {
                        return;
                    }

                    expect(Object.keys(markups), `unknown ${kind} markup in ${key}`).toContain(markup.name);
                    const expectedOptions = {
                        required: markups[markup.name].required ?? [],
                        optional: markups[markup.name].optional ?? [],
                    };
                    expect(actualOptions, `missing required options of ${kind} markup ${markup.name} in ${key}`)
                        .toEqual(expect.arrayContaining(expectedOptions.required));
                    expect([...expectedOptions.required, ...expectedOptions.optional], `invalid options of ${kind} markup ${markup.name} in ${key}`)
                        .toEqual(expect.arrayContaining(actualOptions));
                },
            });
        }
    });

    test('contain valid morphemes', async () => {
        const morphemes = [...(config.pronouns.morphemes ?? []), ...(nounsData?.morphemes ?? [])];
        for (const { key, value } of iterate()) {
            const message = parseMessage(value);
            visit(message, {
                markup(markup) {
                    if (markup.kind === 'standalone' && markup.name === 'morpheme') {
                        if (markup.options?.name === undefined) {
                            throw Error(`${key}: name option of ${JSON.stringify(markup)} must be defined`);
                        }
                        if (markup.options.name.type === 'variable') {
                            return;
                        }
                        expect(morphemes, `unknown morpheme in ${key}`).toContain(markup.options.name.value);
                    }
                },
            });
        }
    });

    test('contain valid nouns', async () => {
        for (const { key, value } of iterate()) {
            const message = parseMessage(value);
            visit(message, {
                markup(markup) {
                    if (markup.kind === 'standalone' && markup.name === 'noun') {
                        if (markup.options?.stems?.type !== 'literal') {
                            throw new Error(`${key}: stems option of ${JSON.stringify(markup)} must be a literal`);
                        }
                        expect(Object.keys(nounsData?.stems ?? {}), `unknown stems in ${key}`)
                            .toEqual(expect.arrayContaining(Object.keys(parseStems(markup.options.stems.value))));

                        if (markup.options?.class?.type !== 'literal') {
                            throw new Error(`${key}: class option of ${JSON.stringify(markup)} must be a literal`);
                        }
                        expect(Object.keys(nounsData?.classes ?? {}), `unknown class in ${key}`)
                            .toContain(markup.options.class.value);

                        if (markup.options?.case?.type !== 'literal') {
                            throw new Error(`${key}: case option of ${JSON.stringify(markup)} must be a literal`);
                        }
                        expect(Object.keys(nounsData?.cases ?? {}), `unknown case in ${key}`)
                            .toContain(markup.options.case.value);

                        if (markup.options?.numerus?.type !== 'literal') {
                            throw new Error(`${key}: numerus option of ${JSON.stringify(markup)} must be a literal`);
                        }
                        expect(availableNumeri(config), `unknown numerus in ${key}`)
                            .toContain(markup.options.numerus.value);
                    }
                },
            });
        }
    });

    test('contain valid internal links', async () => {
        const routes = await routerOptions.routes!(global.originalRoutes);
        const router = createRouter({ routes, history: createMemoryHistory() });

        for (const { key, value } of iterate()) {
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
                            expect(match[1]).toBeValidPath(router, config, translator, pronouns, nounConventions, key);
                        }
                    }
                },
            });
        }
    });
};
