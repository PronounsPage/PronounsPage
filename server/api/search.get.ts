import fs from 'node:fs/promises';

import { JSDOM } from 'jsdom';
import marked from 'marked';
import MiniSearch from 'minisearch';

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

export default defineEventHandler(async (event) => {
    const index = new MiniSearch<SearchDocumentPost>({
        fields: ['url', 'title', 'content'],
    });

    const posts: SearchDocumentPost[] = [];
    for (const post of (await getPosts())) {
        const content = await fs.readFile(`${rootDir}/data/blog/${post.slug}.md`, 'utf-8');
        const markdown = marked(content);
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
        return posts[result.id];
    });
});
