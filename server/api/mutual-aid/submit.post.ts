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

    if (!Object.hasOwn(MUTUAL_AID_CATEGORIES, body.category)) {
        throw createError({ status: 400, statusText: 'Invalid category' });
    }

    const id = ulid();
    await db.get(SQL`
        INSERT INTO aid_flyer (id, locale, userId, category, title, content, link, expiresAt, approved)
        VALUES (
            ${id}, ${locale}, ${user.id}, ${body.category},
            ${body.title}, ${body.content}, ${body.link},
            ${Math.floor(new Date(body.expiresAt).getTime() / 1000)},
            0
        )
    `);

    setResponseStatus(event, 201, 'Created');
    return { id };
});
