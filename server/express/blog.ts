import { Router } from 'express';
import { rootDir } from '../paths.ts';
import { reactionOptions } from '~/src/blog/reactions.ts';
import { handleErrorAsync } from '../../src/helpers.ts';
import fs from 'fs';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';
import type { Database } from '~/server/db.ts';
import type { UserRow } from '~/server/express/user.ts';
import { caches } from '../../src/cache.ts';

export interface Post {
    slug: string;
    title: string;
    date: string;
    authors: string[];
    hero: { src: string, alt: string, class: string } | null;
}

const router = Router();

router.get('/blog', handleErrorAsync(async (req, res) => {
    const posts = await caches.blog.fetch(async () => {
        const dir = `${rootDir}/data/blog`;
        const posts: Post[] = [];
        fs.readdirSync(dir).forEach((file) => {
            if (!file.endsWith('.md')) {
                return;
            }

            const slug = file.substring(0, file.length - 3);
            const content = fs.readFileSync(`${dir}/${file}`)
                .toString('utf-8')
                .split('\n')
                .filter((l) => !!l);

            let title = '',
                date = '',
                authorsRaw = '',
                authors = [],
                hero = null;

            try {
                title = content[0].match(/^# (.*)$/)![1];
            } catch {
                return;
            }

            try {
                [, date, authorsRaw] = content[1].match(/^<small>(\d\d\d\d-\d\d-\d\d) \| ([^|]*).*<\/small>$/)!;
                authors = authorsRaw.split(',').map((a) => {
                    a = a.trim();
                    const teamName = global.config.contact.team?.route;
                    if (teamName && a.startsWith(teamName)) {
                        return teamName;
                    }
                    const m = a.match(/^\[([^\]]+)]/);
                    if (m) {
                        return m[1];
                    }
                    return a;
                });
            } catch {
                return;
            }

            try {
                const classHeroImages = content.map((x) => x.match(/<img src="([^"]+)" class="hero([^"]*)" alt="([^"]*)"/)).filter((x) => !!x);
                if (classHeroImages.length) {
                    hero = {
                        src: classHeroImages[0][1],
                        alt: classHeroImages[0][3],
                        class: classHeroImages[0][2].replace('d-none', ''),
                    };
                    throw 'continue';
                }

                const images = content.map((x) => x.match(/^!\[([^\]]*)]\(([^)]+)\)$/)).filter((x) => !!x);
                if (images.length) {
                    hero = {
                        src: images[0][2],
                        alt: images[0][1],
                        class: '',
                    };
                }
            } catch {
            }

            posts.push({ slug, title, date, authors, hero });
        });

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
    });

    return res.json(posts.filter((post) => {
        if (req.query.shortcuts !== undefined) {
            if (!global.config.blog || !global.config.blog.shortcuts) {
                return false;
            }

            if (!Object.values(global.config.blog.shortcuts).includes(post.slug)) {
                return false;
            }
        }

        if (req.query.slugs !== undefined) {
            const slugs = Array.isArray(req.query.slugs) ? req.query.slugs : [req.query.slugs];
            if (!slugs.includes(post.slug)) {
                return false;
            }
        }

        return true;
    }));
}));

export interface BlogReactions {
    total: Record<string, number>;
    user?: string[];
}

const getReactions = async (db: Database, slug: string, userId: UserRow['id'] | undefined): Promise<BlogReactions> => {
    const totalReactions = await db.all<{ c: number, emoji: string }>(SQL`SELECT COUNT(*) as c, emoji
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

router.get('/blog/:slug/reactions', handleErrorAsync(async (req, res) => {
    return res.json(await getReactions(req.db, req.params.slug, req.user?.id));
}));

router.post('/blog/:slug/reactions', handleErrorAsync(async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Unauthorised' });
    }
    const emoji = req.body.emoji;
    if (!reactionOptions.includes(emoji)) {
        return res.status(400).json({ error: 'Invalid emoji' });
    }
    const slug = req.params.slug;
    await req.db.get(SQL`DELETE FROM blog_reactions
       WHERE locale = ${global.config.locale} AND slug = ${slug} AND user_id = ${req.user.id} AND emoji = ${emoji}`);
    if (req.body.reaction) {
        await req.db.get(SQL`INSERT INTO blog_reactions (id, locale, slug, emoji, user_id)
            VALUES (${ulid()}, ${global.config.locale}, ${slug}, ${emoji}, ${req.user.id})`);
    }
    return res.json(await getReactions(req.db, slug, req.user.id));
}));

export default router;
