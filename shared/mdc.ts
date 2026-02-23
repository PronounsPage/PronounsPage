import fs from 'node:fs/promises';
import path from 'path';

import type { MDCNode } from '@nuxtjs/mdc';
import { parseMarkdown } from '@nuxtjs/mdc/runtime';
import * as Sentry from '@sentry/nuxt';

import type { MarkdownPost } from '#shared/types/blog.ts';

export async function loadParseEnrichMarkdown(filepath: string, raw: boolean = false): Promise<MarkdownPost | null> {
    try {
        let resolvedFilepath = filepath;

        if (!raw && filepath.startsWith('~~/')) {
            const cleanPath = filepath.replace(/\?raw$/, '');
            if (import.meta.server) {
                const rootDir = process.cwd().replace(/\/\.output(?:-\w+)?$/, '');
                resolvedFilepath = `${rootDir}/${cleanPath.slice(3)}`;
                // falls through to the resolvedFilepath.startsWith('/') branch below
            } else {
                return $fetch('/api/markdown', { query: { path: cleanPath } }) as Promise<MarkdownPost | null>;
            }
        }

        const rawMarkdown = raw
            ? filepath
            : (resolvedFilepath.startsWith('/')
                    ? await fs.readFile(resolvedFilepath, 'utf-8') // server context
                    : (await import(`${resolvedFilepath}?raw`)).default // nuxt context
                )
        ;

        const ast = await parseMarkdown(rawMarkdown) as MarkdownPost;

        ast.data.slug = raw ? 'dummy-slug' : path.basename(resolvedFilepath, path.extname(resolvedFilepath));
        ast.raw = rawMarkdown;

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
    } catch (error) {
        Sentry.captureException(error);
        console.error(error);
        return null;
    }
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
