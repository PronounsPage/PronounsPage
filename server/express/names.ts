import { Router } from 'express';
import type { Request } from 'express';
import { getH3Event } from 'h3-express';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { handleErrorAsync } from '../../src/helpers.ts';
import { auditLog } from '../audit.ts';
import type { Database } from '../db.ts';

import { getLocale } from '~/server/data.ts';

interface NameRow {
    id: string;
    name: string;
    locale: string;
    origin: string | null;
    meaning: string | null;
    usage: string | null;
    legally: string | null;
    pros: string | null;
    cons: string | null;
    notablePeople: string | null;
    links: string | null;
    namedays: string | null;
    namedaysComment: string | null;
    deleted: number;
    approved: number;
    base_id: string | null;
    author_id: string | null;
}

const approve = async (db: Database, id: string, locale: string) => {
    const { base_id } = (await db.get<Pick<NameRow, 'base_id'>>(SQL`SELECT base_id FROM names WHERE id=${id}`))!;
    if (base_id) {
        await db.get(SQL`
            UPDATE names
            SET deleted=1
            WHERE id = ${base_id}
        `);
    }
    await db.get(SQL`
        UPDATE names
        SET approved = 1, base_id = NULL
        WHERE id = ${id}
    `);
    await invalidateCache('names', locale);
};

const router = Router();

const getNames = defineCachedFunction(async (db: Database, isGranted: Request['isGranted'], locale: string) => {
    return await db.all(SQL`
            SELECT n.*, u.username AS author FROM names n
            LEFT JOIN users u ON n.author_id = u.id
            WHERE n.locale = ${locale}
            AND n.deleted = 0
            AND n.approved >= ${isGranted('names') ? 0 : 1}
            ORDER BY n.approved, n.name
        `);
}, {
    name: 'names',
    getKey: (db, isGranted, locale) => locale,
    shouldBypassCache: (db, isGranted) => isGranted('names'),
    maxAge: 24 * 60 * 60,
});

router.get('/names', handleErrorAsync(async (req, res) => {
    const locale = getLocale(getH3Event(req));
    return res.json(await getNames(req.db, req.isGranted, locale));
}));

router.post('/names/submit', handleErrorAsync(async (req, res) => {
    if (!req.user || !await req.isUserAllowedToPost()) {
        return res.status(401).json({ error: 'Unauthorised' });
    }

    const locale = getLocale(getH3Event(req));

    const id = ulid();
    await req.db.get(SQL`
        INSERT INTO names (id, name, locale, origin, meaning, usage, legally, pros, cons, notablePeople, links, namedays, namedaysComment, deleted, approved, base_id, author_id)
        VALUES (
            ${id},
            ${req.body.name}, ${locale},
            ${req.body.origin || null}, ${req.body.meaning || null}, ${req.body.usage || null}, ${req.body.legally || null},
            ${req.body.pros.length ? req.body.pros.join('|') : null}, ${req.body.cons.length ? req.body.cons.join('|') : null},
            ${req.body.notablePeople.length ? req.body.notablePeople.join('|') : null}, ${req.body.links.length ? req.body.links.join('|') : null},
            ${req.body.namedays.length ? req.body.namedays.join('|') : null}, ${req.body.namedaysComment || null},
            0, 0, ${req.body.base}, ${req.user ? req.user.id : null}
        )
    `);
    await auditLog(req, 'names/submitted', { ...req.body });

    if (req.isGranted('names')) {
        await approve(req.db, id, locale);
        await auditLog(req, 'names/approved', { id });
    }

    return res.json('ok');
}));

router.post('/names/hide/:id', handleErrorAsync(async (req, res) => {
    if (!req.isGranted('names')) {
        return res.status(401).json({ error: 'Unauthorised' });
    }

    await req.db.get(SQL`
        UPDATE names
        SET approved = 0
        WHERE id = ${req.params.id}
    `);

    await invalidateCache('names', getLocale(getH3Event(req)));

    await auditLog(req, 'names/hidden', { id: req.params.id });

    return res.json('ok');
}));

router.post('/names/approve/:id', handleErrorAsync(async (req, res) => {
    if (!req.isGranted('names')) {
        return res.status(401).json({ error: 'Unauthorised' });
    }

    await approve(req.db, req.params.id, getLocale(getH3Event(req)));

    await auditLog(req, 'names/approved', { id: req.params.id });

    return res.json('ok');
}));

router.post('/names/remove/:id', handleErrorAsync(async (req, res) => {
    if (!req.isGranted('names')) {
        return res.status(401).json({ error: 'Unauthorised' });
    }

    await req.db.get(SQL`
        UPDATE names
        SET deleted=1
        WHERE id = ${req.params.id}
    `);

    await invalidateCache('names', getLocale(getH3Event(req)));

    await auditLog(req, 'names/removed', { id: req.params.id });

    return res.json('ok');
}));

export default router;
