import fs from 'node:fs/promises';

import { JSDOM } from 'jsdom';
import marked from 'marked';
import MiniSearch from 'minisearch';
import type { MatchInfo } from 'minisearch';

import { getPosts, type PostMetadata } from '~/server/blog.ts';
import { loadSuml, loadSumlFromBase } from '~/server/loader.ts';
import { rootDir } from '~/server/paths.ts';
import parseMarkdown from '~/src/parseMarkdown.ts';
import { Translator } from '~/src/translator.ts';

const translations = loadSuml('translations');
const baseTranslations = loadSumlFromBase('locale/_base/translations');

const translator = new Translator(translations, baseTranslations, global.config);

interface SearchDocumentPost extends PostMetadata {
    id: number;
    url: string;
    content: string;
}

const getTermsByField = (matches: MatchInfo): Record<string, string[]> => {
    const termsByField: Record<string, string[]> = {};
    for (const [term, fields] of Object.entries(matches)) {
        if (term.length === 1) {
            continue;
        }
        for (const field of fields) {
            if (!Object.hasOwn(termsByField, field)) {
                termsByField[field] = [];
            }
            termsByField[field].push(term);
        }
    }
    return termsByField;
};

const FRAGMENT_MAX_WORDCOUNT = 24;

const highlightMatches = (field: string, terms: string[] | undefined, fragment: boolean = false): string => {
    const termsRegex = terms && terms.length > 0 ? new RegExp(`\\b(${terms.join('|')})\\b`, 'ig') : undefined;

    if (fragment) {
        const words = field.split(' ');
        const firstMatch = termsRegex !== undefined ? words.findIndex((word) => word.match(termsRegex)) : 0;
        const start = Math.max(Math.min(firstMatch - 2, words.length - FRAGMENT_MAX_WORDCOUNT), 0);
        const end = Math.min(start + FRAGMENT_MAX_WORDCOUNT, words.length);
        field = `${start > 0 ? '[…] ' : ''}${words.slice(start, end).join(' ')}${end < words.length ? ' […]' : ''}`;
    }

    if (termsRegex === undefined) {
        return field;
    }
    return field.replaceAll(termsRegex, `<mark>$1</mark>`);
};

export default defineEventHandler(async (event) => {
    const index = new MiniSearch<SearchDocumentPost>({
        fields: ['url', 'title', 'content'],
    });

    const posts: SearchDocumentPost[] = [];
    for (const post of (await getPosts())) {
        const content = await fs.readFile(`${rootDir}/data/blog/${post.slug}.md`, 'utf-8');
        // exclude title, date and author from searchable content
        const lines = content.split('\n').filter((l) => !!l);
        const markdown = marked(lines.slice(2).join('\n'));
        const parsed = await parseMarkdown(markdown, translator);
        const text = JSDOM.fragment(parsed.content ?? '').textContent;
        if (text !== null && config.links.enabled && config.links.blog) {
            posts.push({
                id: posts.length,
                url: `/${encodeURIComponent(config.links.blogRoute)}/${post.slug}`,
                title: post.title,
                date: post.date,
                authors: post.authors,
                hero: post.hero,
                content: text,
            });
        }
    }
    index.addAll(posts);

    const query = getQuery(event);
    const text = query.text as string;
    const results = index.search(text, { prefix: true, fuzzy: 1 });
    return results.map((result) => {
        const post = posts[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            url: post.url,
            title: highlightMatches(post.title, termsByField.title),
            date: post.date,
            authors: post.authors,
            hero: post.hero,
            fragment: highlightMatches(post.content, termsByField.content, true),
            termsByField,
        };
    });
});
