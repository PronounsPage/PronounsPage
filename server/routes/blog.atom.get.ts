import { Feed } from 'feed';

import { getPosts, renderPost } from '#server/blog.ts';
import { getLocale, loadConfig, loadTranslator } from '#server/data.ts';
import { getUrlForLocale } from '#server/src/domain.ts';

// TODO restore caching with defineCachedEventHandler: be mindful of which locale gets cached!

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [config, translator] = await Promise.all([loadConfig(locale), loadTranslator(locale)]);

    if (!config.blog?.enabled) {
        throw notFound();
    }

    const baseUrl = getUrlForLocale(locale);
    const posts = await getPosts(config);

    const feed = new Feed({
        title: `${translator.translate('title')} • ${translator.translate('links.blog')}`,
        description: translator.translate('description'),
        id: baseUrl,
        link: `${baseUrl}/blog.atom`,
        language: config.locale,
        image: `${baseUrl}/icon.png`,
        favicon: `${baseUrl}/icon.png`,
        updated: new Date(posts[0].data.publishedDate),
        copyright: '',
    });

    for (const post of posts) {
        const url = `${baseUrl}/${config.blog.route}/${post.data.slug}`;

        feed.addItem({
            title: post.data.title,
            id: url,
            link: url,
            description: post.data.description,
            content: await renderPost(locale, post.data.slug),
            author: post.data.authors.map((author) => ({
                name: author,
                link: author.startsWith('@') ? `${baseUrl}/${author}` : undefined,
            })),
            date: new Date(post.data.publishedDate),
            image: post.data.heroImg ? `${baseUrl}${post.data.heroImg?.src}` : undefined,
        });
    }

    setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8');

    return feed.atom1();
});
