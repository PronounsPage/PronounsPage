import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const locale = getLocale(event);

    return await db.get<Pick<ProfileRow, 'card' | 'cardDark'>>(SQL`
            SELECT card, cardDark
            FROM profiles
            WHERE userId=${user.id} AND locale=${locale}
        `) ?? { card: null, cardDark: null };
});
