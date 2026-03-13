import { parseMessage, visit } from 'messageformat';
import { beforeAll, expect, test, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import type { Pronoun } from '#shared/classes.ts';
import type { Translator } from '#shared/translations/translator.ts';
import routerOptions from '~/router.options.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';

export const testValidMessageFormat2 = <T extends { key: string } & Partial<Record<V, string>>, V extends keyof T & string>(
    items: T[],
    valueKeys: V[],
    config: Config,
    translator: Translator,
    pronouns: Record<string, Pronoun>,
    displayValueKey = true,
) => {
    beforeAll(() => {
        // for router.options.ts
        vi.mocked(loadConfig).mockImplementation(async () => config);
    });

    const makeKey = (item: T, valueKey: V) => displayValueKey ? `${item.key}.${valueKey}` : item.key;

    test('contains valid MessageFormat 2 syntax', () => {
        for (const item of items) {
            for (const valueKey of valueKeys) {
                const value = item[valueKey];
                if (!value) {
                    continue;
                }
                expect(value).toBeValidMessageFormat2Syntax(makeKey(item, valueKey));
            }
        }
    });

    test('contain valid internal links', async () => {
        const routes = await routerOptions.routes!(global.originalRoutes);
        const router = createRouter({ routes, history: createMemoryHistory() });

        for (const item of items) {
            for (const valueKey of valueKeys) {
                const value = item[valueKey];
                if (!value) {
                    continue;
                }

                const key = makeKey(item, valueKey);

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
        }
    });
};
