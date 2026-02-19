import fs from 'node:fs/promises';

// import { defineCachedFunction } from 'nitropack/runtime';
import SQL from 'sql-template-strings';

import type { BlogReactions } from '#shared/blog/reactions.ts';
import { loadParseEnrichMarkdown } from '#shared/mdc';
import type { MarkdownPost } from '#shared/types/blog.ts';
import type { Config } from '~~/locale/config.ts';
import type { Database } from '~~/server/db.ts';
import type { UserRow } from '~~/server/express/user.ts';
import { rootDir } from '~~/server/paths.ts';

export const renderPost = async (ast: any): Promise<string> => {
    return 'TODO';

    // const MDCRenderer = (await import('@nuxtjs/mdc/runtime/components/MDCRenderer.vue')).default
    // const { renderToString } = await import('@vue/server-renderer');
    // const { createSSRApp, h } = await import('vue');
    //
    // const app = createSSRApp({
    //     render: () => h(MDCRenderer, {
    //         body: ast!.body,
    //         data: ast!.data,
    //     }),
    // });
    //
    // return await renderToString(app);

    // TODO
    // return $fetch(`/blog/render-helper/${slug}.html`);
};

// TODO re-enable caching
// export const getPosts = defineCachedFunction(async (config: Config): Promise<MarkdownPost[]> => {
export const getPosts = async (config: Config): Promise<MarkdownPost[]> => {
    const dir = `${rootDir}/locale/${config.locale}/blog`;
    const posts: MarkdownPost[] = [];

    for (const file of await fs.readdir(dir)) {
        if (!file.endsWith('.md')) {
            continue;
        }

        const ast = await loadParseEnrichMarkdown(`${dir}/${file}`);

        if (ast !== null) {
            posts.push(ast);
        }
    }

    posts.sort((a, b) => {
        if (a.data.publishedDate < b.data.publishedDate) {
            return 1;
        }
        if (a.data.publishedDate > b.data.publishedDate) {
            return -1;
        }
        return 0;
    });

    return posts;
};
// }, {
//     name: 'blog',
//     getKey: (config) => config.locale,
//     maxAge: Infinity,
// });

export const getPostReactions = async (
    db: Database,
    locale: string,
    slug: string,
    userId: UserRow['id'] | undefined,
): Promise<BlogReactions> => {
    const totalReactions = await db.all<{ c: number; emoji: string }>(SQL`SELECT COUNT(*) as c, emoji
        FROM blog_reactions
        WHERE locale = ${locale} AND slug = ${slug}
        GROUP BY emoji`);

    const reactions: BlogReactions = {
        total: Object.fromEntries(totalReactions.map((row) => [row.emoji, row.c])),
    };

    if (userId !== undefined) {
        const userReactions = await db.all<{ emoji: string }>(SQL`SELECT emoji FROM blog_reactions
            WHERE locale = ${locale} AND slug = ${slug} AND user_id = ${userId}`);
        reactions.user = userReactions.map((row) => row.emoji);
    }

    return reactions;
};
