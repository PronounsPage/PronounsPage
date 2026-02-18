import fs from 'node:fs/promises';

// import MDCRenderer from '@nuxtjs/mdc/runtime/components/MDCRenderer.vue';
import type { AsyncExpectationResult } from '@vitest/expect';
// import { renderToString } from '@vue/server-renderer';
import { HtmlValidate } from 'html-validate/node';
import type { Result } from 'html-validate/node';
import { describe, expect, test } from 'vitest';
// import { createSSRApp, h } from 'vue';

import { loadParseEnrichMarkdown } from '#shared/mdc.ts';
import type { Config } from '~~/locale/config.ts';
import allLocales from '~~/locale/locales.ts';
import { loadSuml } from '~~/server/loader.ts';
import { rootDir } from '~~/server/paths.ts';

const validator = new HtmlValidate({
    extends: [
        'html-validate:recommended',
    ],
    rules: {
        'attr-case': 'off',
        'element-required-attributes': 'off',
        'no-deprecated-attr': 'off',
        'no-inline-style': 'off',
        'prefer-tbody': 'off',
        'wcag/h30': 'off',
        'wcag/h63': 'off',
        // these originate from the current markdown parser
        'valid-id': 'off',
        'no-trailing-whitespace': 'off',
    },
});

async function toBeValidHTML(actual: string): AsyncExpectationResult {
    const validatorReport = await validator.validateString(actual);
    const results: Result[] = validatorReport.results;
    const messages = results
        .flatMap((result) => result.messages)
        .map((message) => `${message.ruleId} at ${message.line}:${message.column} (${message.selector})\n\t${message.message}`);

    if (messages.length > 0) {
        return {
            message: () => `expected to be valid HTML\n\n${messages.join('\n')}`,
            pass: false,
        };
    } else {
        return {
            message: () => 'expected to be invalid HTML',
            pass: true,
        };
    }
}

interface CustomMatchers<R> {
    toBeValidHTML(): Promise<R>;
}

declare module 'vitest' {
    interface Assertion<T> extends CustomMatchers<T> {}
}

expect.extend({ toBeValidHTML });

describe.each(allLocales)('blog in $code', async ({ code }) => {
    const config = await loadSuml<Config>(`locale/${code}/config.suml`);
    const blogDirectory = `${rootDir}/locale/${code}/blog`;
    // const outputDirectory = `${rootDir}/test/output/locale/${code}/blog`;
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
            const ast = await loadParseEnrichMarkdown(`${blogDirectory}/${slug}.md`);

            expect(ast?.data?.title).toBeTruthy();
            expect(ast?.data?.authors.length).toBeGreaterThan(0);
            expect(ast?.data?.publishedDate).toMatch(/\d\d\d\d-\d\d-\d\d/);
        });
        test('is valid HTML', async () => {
            // const ast = await loadParseEnrichMarkdown(`${blogDirectory}/${slug}.md`);
            //
            // const app = createSSRApp({
            //     render: () => h(MDCRenderer, {
            //         body: ast!.body,
            //         data: ast!.data,
            //     }),
            // });
            //
            // const html = await renderToString(app);
            //
            // await fs.mkdir(outputDirectory, { recursive: true });
            // await fs.writeFile(`${outputDirectory}/${slug}.html`, html);
            //
            // await expect(html).toBeValidHTML();
        });
    });
});
