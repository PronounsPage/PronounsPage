import { getPosts } from '#server/blog.ts';
import { getLocale, loadConfig, loadParseEnrichMarkdown } from '#server/data.ts';
import { rootDir } from '#server/paths.ts';
import { invalidateCache } from '#server/utils/cache.ts';
import type { MarkdownPost, MarkdownPostData } from '#shared/types/blog.ts';

export default defineEventHandler(async (event) => {
    const config = await loadConfig(getLocale(event));
    if (!config.blog?.enabled) {
        throw notFound();
    }

    const query = getQuery(event);
    let posts = await getPosts(config);

    if (query.slugs !== undefined) {
        const requestedSlugs = Array.isArray(query.slugs) ? query.slugs : [query.slugs];
        const cachedSlugs = new Set(posts.map((p) => p.data.slug));
        const missingSlugs = requestedSlugs.filter((s) => !cachedSlugs.has(s));

        if (missingSlugs.length > 0) {
            const extra = (await Promise.all(
                missingSlugs.map((slug) => loadParseEnrichMarkdown(`${rootDir}/locale/${config.locale}/blog/${slug}.md`)),
            )).filter(Boolean) as MarkdownPost[];

            if (extra.length > 0) {
                await invalidateCache('blog', config.locale);
                posts = [...posts, ...extra];
            }
        }
    }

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
