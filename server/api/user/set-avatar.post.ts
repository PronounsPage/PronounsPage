import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const source = body.source || null;

    if (!isValidAvatarSource(source)) {
        throw createError({
            statusCode: 400,
            statusText: 'Invalid avatar source',
        });
    }

    const locale = getLocale(event);

    await db.get(SQL`
            UPDATE users
            SET avatarSource = ${source}
            WHERE id = ${user.id}
        `);

    await resetCards(db, user.id);

    await invalidateCache('banner', `${locale}:@${user.username}`);

    await auditLog(event, 'auth/changed_avatar', { source: body.source });

    return { token: await issueAuthentication(db, locale, user) };
});
