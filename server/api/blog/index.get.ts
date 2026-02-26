import type { MarkdownPost, MarkdownPostData } from '#shared/types/blog.ts';
import { getPosts } from '~~/server/blog.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const config = await loadConfig(getLocale(event));
    if (!config.links.enabled || !config.links.blog) {
        throw createError({
            status: 404,
            statusText: 'Not Found',
        });
    }

    const query = getQuery(event);
    const posts = await getPosts(config);

    return posts.filter((post) => {
        if (query.shortcuts !== undefined) {
            if (!config.blog || !config.blog.shortcuts) {
                return false;
            }

            if (!Object.values(config.blog.shortcuts).includes(post.data.slug)) {
                return false;
            }
        }

        if (query.slugs !== undefined) {
            const slugs = Array.isArray(query.slugs) ? query.slugs : [query.slugs];
            if (!slugs.includes(post.data.slug)) {
                return false;
            }
        }

        return true;
    }).map((post: MarkdownPost): MarkdownPostData => ({
        slug: post.data.slug,
        title: post.data.title,
        publishedDate: post.data.publishedDate,
        authors: post.data.authors,
        heroImg: post.data.heroImg,
        description: '',
    }));
});
