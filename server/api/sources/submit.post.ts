import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { clearKey, PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveSourceEntry } from '~~/server/sources.ts';
import { isAllowedToPost } from '~~/server/user.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const { user, isGranted } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!user || !await isAllowedToPost(db, user)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const body = await readBody(event);
    const id = ulid();
    await db.get(SQL`
        INSERT INTO sources (
            id, locale, pronouns, type, author, title, extra, year, fragments,
            comment, link, key, images, spoiler, submitter_id, base_id
        )
        VALUES (
            ${id}, ${locale}, ${body.pronouns.join(';')},
            ${body.type}, ${body.author}, ${body.title}, ${body.extra}, ${body.year},
            ${body.fragments.join('@').replace(/\n/g, '|')}, ${body.comment}, ${body.link},
            ${clearKey(body.key)}, ${body.images ? body.images.join(',') : null}, ${body.spoiler ? 1 : 0},
            ${user.id}, ${body.base}
        )
    `);
    await auditLog({ user, auditDb: event.context.auditDb }, 'sources/submitted', body);

    if (isGranted(PermissionAreas.Sources)) {
        await approveSourceEntry(db, id, locale);
        await auditLog({ user, auditDb: event.context.auditDb }, 'sources/approved', { id });
    }

    setResponseStatus(event, 201, 'Created');
});
