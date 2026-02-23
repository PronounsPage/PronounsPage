import fs from 'node:fs/promises';
import path from 'path';

import type { MDCNode } from '@nuxtjs/mdc';
import { parseMarkdown } from '@nuxtjs/mdc/runtime';
import * as Sentry from '@sentry/nuxt';

import type { MarkdownPost } from '#shared/types/blog.ts';

export async function loadParseEnrichMarkdown(filepath: string): Promise<MarkdownPost | null> {
    try {
        if (filepath.startsWith('~~/')) {
            if (import.meta.server) {
                const { rootDir } = await import('~~/server/paths.ts');
                filepath = `${rootDir}/${filepath.slice(3)}`;
            } else {
                return $fetch('/api/blog/markdown', { query: { path: filepath } });
            }
        }

        const rawMarkdown = filepath.startsWith('/')
            ? await fs.readFile(filepath, 'utf-8') // server context
            : (await import(`${filepath}?raw`)).default; // vite context

        return parseEnrichMarkdown(
            rawMarkdown,
            path.basename(filepath, path.extname(filepath)),
        );
    } catch (error) {
        Sentry.captureException(error);
        console.error(error);
        return null;
    }
}

export async function parseEnrichMarkdown(markdown: string, slug: string = ''): Promise<MarkdownPost | null> {
    const ast = await parseMarkdown(markdown) as MarkdownPost;

    ast.data.slug = slug;
    ast.raw = markdown;

    traverseNodes(ast.body.children, (node) => {
        if (node.type === 'element' && node.tag === 'imprint') {
            if (ast.data.publishedDate) {
                return;
            }
            ast.data.publishedDate = node.props!.published;
            try {
                const authors = JSON.parse(node.props![':authors'] || node.props!.authors || '[]');
                ast.data.authors = authors.map((author: string | Record<string, string>): string => {
                    return typeof (author) === 'string' ? author : Object.keys(author)[0];
                });
            } catch {
                console.error(node.props);
            }
        }
        if (node.type === 'element' && node.tag === 'img') {
            if (ast.data.heroImg && !node.props!.className?.includes('hero')) {
                return;
            }
            ast.data.heroImg = {
                src: node.props!.src,
                alt: node.props!.alt || '',
                className: (node.props!.className || []).filter((c: string) => !['hero', 'd-none'].includes(c)),
            };
        }
    });

    return ast;
}

function traverseNodes(nodes: MDCNode[], callback: (node: MDCNode) => void): void {
    for (const node of nodes) {
        callback(node);

        if (node.type === 'element' && node.children) {
            traverseNodes(node.children, callback);
        }
    }
}

/**
 * MDC treats frontmatter `filename.png: "label"` as a nested tree {filename: {png: "label"}}
 * and I didn't find a way to disable that behaviour. hence, the workaround
 */
export function flattenYamlDict(
    obj: Record<string, string | Record<string, any>>, // eslint-disable-line @typescript-eslint/no-explicit-any
    parentKey: string = '',
    result: Record<string, string> = {},
): Record<string, string> {
    for (const key in obj) {
        if (Object.hasOwn(obj, key)) {
            const newKey = parentKey ? `${parentKey}.${key}` : key;
            if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                flattenYamlDict(obj[key], newKey, result);
            } else {
                result[newKey] = obj[key] as string;
            }
        }
    }
    return result;
}
