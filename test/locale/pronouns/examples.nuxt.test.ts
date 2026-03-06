import { parseMessage } from 'messageformat';
import type { Model } from 'messageformat';
import { describe, expect, test, vi } from 'vitest';

import type { ExampleSource } from '#shared/language/examples.ts';
import { loadConfig } from '~/src/data.ts';
import type { Config } from '~~/locale/config.ts';
import { loadSuml } from '~~/server/loader.ts';
import { localesWithConfig } from '~~/test/locale/locales.ts';
import { testValidMessageFormat2 } from '~~/test/locale/mf2.ts';

vi.mock('~/src/data.ts');
vi.mocked(loadConfig).mockImplementation(async () => await loadSuml<Config>('locale/_base/config.suml'));

const localesWithPronouns = localesWithConfig.filter(({ config }) => config.pronouns.enabled);

const extractSelectors = (message: Model.Message) => {
    if (message.type !== 'select') {
        return [];
    }
    return message.selectors;
};

describe.each(localesWithPronouns)('$code', async ({ code }) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const exampleSources = (await loadSuml<ExampleSource[]>(`locale/${code}/pronouns/examples.suml`))
        .map((exampleSource) => typeof exampleSource === 'string' ? { text: exampleSource } : exampleSource)
        .map((exampleSource, index) => ({ key: index.toString(), ...exampleSource }));

    await testValidMessageFormat2(exampleSources, ['text'], code, false);

    const exampleMessages = exampleSources.map((exampleSource) => parseMessage(exampleSource.text));

    test('contains plural examples when language has plurals', () => {
        const hasExamplesWithPlurals = exampleMessages.some((message) => {
            const selectors = extractSelectors(message);
            return selectors.some((selector) => selector.name === 'pronoun.numerus');
        });
        expect(hasExamplesWithPlurals).toBe(!!config.pronouns.plurals);
    });
    test('contains honorific examples when language has honorifics', () => {
        const hasExamplesWithHonorifics = exampleMessages.some((message) => {
            const selectors = extractSelectors(message);
            return selectors.some((selector) => selector.name === 'pronoun.numerusHonorific');
        });
        expect(hasExamplesWithHonorifics).toBe(!!config.pronouns.honorifics);
    });
});
