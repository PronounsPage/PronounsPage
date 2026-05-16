import { DateTime } from 'luxon';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { getLocale, loadConfig } from '#server/data.ts';
import { isAllowedToPost } from '#server/utils/user.ts';
import { MUTUAL_AID_CATEGORIES } from '#shared/mutualAid.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!user || !await isAllowedToPost(db, user)) {
        throw createError({ status: 401, statusText: 'Unauthorised' });
    }

    const hasProfile = await db.get(SQL`
        SELECT 1 FROM profiles WHERE userId = ${user.id} AND locale = ${locale}
    `);
    if (!hasProfile) {
        throw createError({ status: 403, statusText: 'No profile in this locale' });
    }

    const body = await readBody(event);

    const title = String(body.title ?? '').trim();
    const content = String(body.content ?? '').replace(/[\r\n]+/g, ' ').trim();
    const link = String(body.link ?? '').trim();
    const expiresAt = DateTime.fromISO(String(body.expiresAt ?? ''), { zone: 'utc' }).startOf('day');
    const today = DateTime.now().startOf('day');

    let isLinkValid = true;
    try {
        new URL(link);
    } catch {
        isLinkValid = false;
    }

    if (
        !Object.hasOwn(MUTUAL_AID_CATEGORIES, body.category) ||
        !title || title.length > 256 ||
        !content || content.length > 500 ||
        !link || link.length > 512 || !isLinkValid ||
        !expiresAt.isValid || expiresAt < today.plus({ weeks: 1 }) || expiresAt > today.plus({ months: 3, days: 1 })
    ) {
        await auditLog(event, 'mutual-aid/submit_form_validation_failed', body);
        throw createError({ statusCode: 400, statusText: 'crud.validation.genericForm' });
    }

    const id = ulid();
    await db.get(SQL`
        INSERT INTO aid_flyer (id, locale, userId, category, title, content, link, expiresAt, approved)
        VALUES (
            ${id}, ${locale}, ${user.id}, ${body.category},
            ${title}, ${content}, ${link},
            ${expiresAt.toSeconds()},
            0
        )
    `);

    await auditLog(event, 'mutual-aid/submitted', { id, category: body.category, title, link });

    setResponseStatus(event, 201, 'Created');
    return { id };
});
