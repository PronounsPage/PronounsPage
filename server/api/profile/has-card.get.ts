import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    if (!user) {
        throw createError({
            statusCode: 401,
            message: 'Unauthorised',
        });
    }

    const locale = getLocale(event);

    const card = await db.get(SQL`
            SELECT card, cardDark
            FROM profiles
            WHERE userId=${user.id} AND locale=${locale}
        `);

    return card;
});
