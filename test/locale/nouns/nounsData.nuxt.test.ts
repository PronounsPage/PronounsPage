import { describe, expect, test, vi } from 'vitest';

import type { VariantsFromBaseConverter } from '#shared/language/grammarTables.ts';
import { numeri } from '#shared/nouns.ts';
import type { NounsData } from '#shared/nouns.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import { loadSuml } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';
import { testValidMessageFormat2 } from '~~/test/locale/mf2.ts';

vi.mock('~/src/data.ts');
vi.mocked(loadConfig).mockImplementation(async () => await loadSuml<Config>('locale/_base/config.suml'));

const localesWithNounsData = localesWithConfig.filter(({ config }) => config.nouns.enabled && (config.nouns.declension || config.nouns.conventions?.enabled));

describe.each(localesWithNounsData)('$code', async ({ code, config }) => {
    let nounsData: NounsData | undefined;
    try {
        nounsData = await loadSuml<NounsData>(`locale/${code}/nouns/nounsData.suml`);
    } catch (error) {
        nounsData = undefined;
    }

    if (config.nouns.enabled && config.nouns.declension) {
        test('config.nouns.declension.enabled requires properties in nouns/nounsData.suml', () => {
            expect(nounsData?.declensions).toBeDefined();
        });
    }
    if (config.nouns.enabled && config.nouns.conventions?.enabled) {
        test('config.nouns.conventions.enabled requires properties in nouns/nounsData.suml', () => {
            expect(nounsData?.morphemes).toBeDefined();
            expect(nounsData?.conventions).toBeDefined();
            expect(nounsData?.conventionGroups).toBeDefined();
            expect(nounsData?.classes).toBeDefined();
            expect(nounsData?.classExample).toBeDefined();
            expect(nounsData?.examples).toBeDefined();
        });
    }

    if (!nounsData) {
        return;
    }

    if (nounsData.grammarTables) {
        test('grammar tables have valid variant types', async () => {
            const grammarTableVariantsConverter = (await import(`~~/locale/${code}/language/grammarTableVariantsConverter.ts`)).default as VariantsFromBaseConverter;

            for (const grammarTable of nounsData.grammarTables!) {
                for (const section of grammarTable.sections) {
                    if (!Array.isArray(section.variants)) {
                        expect(Object.keys(grammarTableVariantsConverter)).toContain(section.variants.type);
                    }
                }
            }
        });
    }
    if (nounsData.conventions) {
        await testValidMessageFormat2(entriesWithKeys(nounsData.conventions), ['description'], code);
        test('conventions have valid morphemes', () => {
            for (const convention of Object.values(nounsData.conventions!)) {
                expect(nounsData.morphemes)
                    .toEqual(expect.arrayContaining(Object.keys(convention.morphemes)));
            }
        });
        test('conventions have valid classes in templates', () => {
            for (const convention of Object.values(nounsData.conventions!)) {
                expect(Object.keys(nounsData.classes!))
                    .toEqual(expect.arrayContaining(Object.keys(convention.templates)));
            }
        });
        test('convention templates have valid declensions', () => {
            for (const convention of Object.values(nounsData.conventions!)) {
                for (const template of Object.values(convention.templates)) {
                    expect(Object.keys(nounsData.declensions!))
                        .toContain(template.declension);
                }
            }
        });
        test('convention templates have valid stems', () => {
            for (const convention of Object.values(nounsData.conventions!)) {
                for (const template of Object.values(convention.templates)) {
                    if (template.stem === undefined) {
                        continue;
                    }
                    expect(Object.keys(nounsData.stems!))
                        .toContain(template.stem);
                }
            }
        });
    }
    if (nounsData.conventions && nounsData.conventionGroups) {
        test('convention groups reference conventions by key', () => {
            for (const group of Object.values(nounsData.conventionGroups!)) {
                expect(Object.keys(nounsData.conventions!)).toEqual(expect.arrayContaining(group.conventions));
            }
        });
    }
    if (nounsData.cases && nounsData.declensions) {
        test('declensions have valid cases', () => {
            for (const declension of Object.values(nounsData.declensions!)) {
                for (const numerus of numeri) {
                    expect(Object.keys(nounsData.cases!))
                        .toEqual(expect.arrayContaining(Object.keys(declension[numerus] ?? {})));
                }
            }
        });
        test('declensions have valid stems', () => {
            for (const declension of Object.values(nounsData.declensions!)) {
                for (const numerus of numeri) {
                    for (const declensionVariant of Object.values(declension[numerus] ?? {})) {
                        if (Array.isArray(declensionVariant)) {
                            continue;
                        }
                        expect(Object.keys(nounsData.stems!)).toContain(declensionVariant.stem);
                    }
                }
            }
        });
    }
    if (nounsData.examples) {
        const exampleSources = nounsData.examples.sentences
            .map((exampleSource) => typeof exampleSource === 'string' ? { text: exampleSource } : exampleSource)
            .map((exampleSource, index) => ({ key: index.toString(), ...exampleSource }));
        await testValidMessageFormat2(exampleSources, ['text'], code, false);
    }
    if (nounsData.classes) {
        test('classes have valid example stems', () => {
            for (const nounClass of Object.values(nounsData.classes!)) {
                expect(Object.keys(nounsData.stems!))
                    .toEqual(expect.arrayContaining(Object.keys(nounClass.exampleStems)));
            }
        });
    }
    if (nounsData.classes && nounsData.classGroups) {
        test('class groups reference classes by key', () => {
            for (const group of Object.values(nounsData.classGroups!)) {
                expect(Object.keys(nounsData.classes!)).toEqual(expect.arrayContaining(group.classes));
            }
        });
    }
});
