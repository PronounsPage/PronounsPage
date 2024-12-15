import fs from 'node:fs/promises';

import { defineCachedFunction } from 'nitropack/runtime';
import SQL from 'sql-template-strings';

import type { Config } from '~/locale/config.ts';
import type { Database } from '~/server/db.ts';
import type { UserRow } from '~/server/express/user.ts';
import { rootDir } from '~/server/paths.ts';

export interface PostMetadata {
    title: string;
    date: string;
    authors: string[];
    hero: { src: string; alt: string; class: string } | undefined;
}

export interface Post extends PostMetadata {
    slug: string;
}

export const extractMetadata = (config: Config, content: string): PostMetadata | undefined => {
    const lines = content.split('\n').filter((l) => !!l);

    const title = lines[0].match(/^# (.*)$/)?.[1];

    const secondLineMatch = lines[1].match(/^<small>(\d\d\d\d-\d\d-\d\d) \| ([^|]*).*<\/small>$/);
    const date = secondLineMatch?.[1];
    const authors = secondLineMatch?.[2].split(',').map((a) => {
        a = a.trim();
        const teamName = config.contact.team?.route;
        if (teamName && a.startsWith(teamName)) {
            return teamName;
        }
        const m = a.match(/^\[([^\]]+)]/);
        if (m) {
            return m[1];
        }
        return a;
    }) ?? [];

    let hero = undefined;
    const classHeroImages = lines
        .map((x) => x.match(/<img src="([^"]+)" class="hero([^"]*)" alt="([^"]*)"/))
        .filter((x) => !!x);
    if (classHeroImages.length) {
        hero = {
            src: classHeroImages[0][1],
            alt: classHeroImages[0][3],
            class: classHeroImages[0][2].replace('d-none', ''),
        };
    } else {
        const images = lines.map((x) => x.match(/^!\[([^\]]*)]\(([^)]+)\)$/)).filter((x) => !!x);
        if (images.length) {
            hero = {
                src: images[0][2],
                alt: images[0][1],
                class: '',
            };
        }
    }

    if (title === undefined || date === undefined) {
        return undefined;
    }
    return { title, date, authors, hero };
};

export const getPosts = defineCachedFunction(async (): Promise<Post[]> => {
    const dir = `${rootDir}/data/blog`;
    const posts: Post[] = [];

    for (const file of await fs.readdir(dir)) {
        if (!file.endsWith('.md')) {
            continue;
        }
        const content = await fs.readFile(`${dir}/${file}`, 'utf-8');

        const slug = file.substring(0, file.length - 3);
        const metadata = extractMetadata(global.config, content);
        if (metadata !== undefined) {
            posts.push({ slug, ...metadata });
        }
    }

    posts.sort((a, b) => {
        if (a.date < b.date) {
            return 1;
        }
        if (a.date > b.date) {
            return -1;
        }
        return 0;
    });

    return posts;
}, {
    name: 'blog',
    getKey: () => 'default',
    maxAge: Infinity,
});

export interface BlogReactions {
    total: Record<string, number>;
    user?: string[];
}

export const getPostReactions = async (
    db: Database,
    slug: string,
    userId: UserRow['id'] | undefined,
): Promise<BlogReactions> => {
    const totalReactions = await db.all<{ c: number; emoji: string }>(SQL`SELECT COUNT(*) as c, emoji
        FROM blog_reactions
        WHERE locale = ${global.config.locale} AND slug = ${slug}
        GROUP BY emoji`);

    const reactions: BlogReactions = {
        total: Object.fromEntries(totalReactions.map((row) => [row.emoji, row.c])),
    };

    if (userId !== undefined) {
        const userReactions = await db.all<{ emoji: string }>(SQL`SELECT emoji FROM blog_reactions
            WHERE locale = ${global.config.locale} AND slug = ${slug} AND user_id = ${userId}`);
        reactions.user = userReactions.map((row) => row.emoji);
    }

    return reactions;
};
