import fs from 'node:fs/promises';

import marked from 'marked';
import { describe, expect, test } from 'bun:test';

import { extractMetadata } from '#shared/blog/metadata.ts';
import parseMarkdown from '#shared/parseMarkdown.ts';
import { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';
import allLocales from '~~/locale/locales.ts';
import type { Translations } from '~~/locale/translations.ts';
import { loadSuml } from '~~/server/loader.ts';

const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');

describe.each(allLocales)('blog in $code', async ({ code }) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const translations = await loadSuml<Translations>(`locale/${code}/translations.suml`);

    const translator = new Translator(translations, baseTranslations, config);

    const blogDirectory = `locale/${code}/blog`;
    const outputDirectory = `test/output/locale/${code}/blog`;
    const slugs = (await fs.readdir(blogDirectory))
        .filter((file) => file.endsWith('.md'))
        .map((file) => file.replace(/\.md$/, ''));

    test('contains posts when enabled', () => {
        if (config.links.blog) {
            expect(slugs).not.toHaveLength(0);
        }
    });

    describe.each(slugs)('post %s', (slug) => {
        test('has valid metadata', async () => {
            const content = await fs.readFile(`${blogDirectory}/${slug}.md`, 'utf-8');
            const metadata = extractMetadata(config, content);
            expect(metadata?.title).toBeTruthy();
            expect(metadata?.authors.length).toBeGreaterThan(0);
            expect(metadata?.date).toMatch(/\d\d\d\d-\d\d-\d\d/);
        });
        test('is valid HTML', async () => {
            const content = await fs.readFile(`${blogDirectory}/${slug}.md`, 'utf-8');
            const parsed = marked(content);
            const blogEntry = await parseMarkdown(parsed, translator);

            await fs.mkdir(outputDirectory, { recursive: true });
            await fs.writeFile(`${outputDirectory}/${slug}.html`, blogEntry.content ?? '');

            await expect(blogEntry.content).toBeValidHTML();
        });
    });
});
