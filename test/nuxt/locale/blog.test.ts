import fs from 'node:fs/promises';

import { describe, expect, test } from 'vitest';

import type { Config } from '~~/locale/config.ts';
import allLocales from '~~/locale/locales.ts';
import { loadParseEnrichMarkdown } from '~~/server/data.ts';
import { loadSuml } from '~~/server/loader.ts';
import { rootDir } from '~~/server/paths.ts';

describe.each(allLocales)('blog in $code', async ({ code }) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const blogDirectory = `${rootDir}/locale/${code}/blog`;
    const slugs = (await fs.readdir(blogDirectory))
        .filter((file) => file.endsWith('.md'))
        .map((file) => file.replace(/\.md$/, ''));

    test('contains posts when enabled', () => {
        if (config.blog?.enabled) {
            expect(slugs).not.toHaveLength(0);
        }
    });

    describe.each(slugs)('post %s', (slug) => {
        test('has valid metadata', async () => {
            const ast = await loadParseEnrichMarkdown(`${blogDirectory}/${slug}.md`);

            expect(ast?.data?.title).toBeTruthy();
            expect(ast?.data?.authors.length).toBeGreaterThan(0);
            expect(ast?.data?.publishedDate).toMatch(/\d\d\d\d-\d\d-\d\d/);
        });
    });
});
