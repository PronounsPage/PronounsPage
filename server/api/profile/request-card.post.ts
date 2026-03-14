import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    const { dark } = getQuery(event);

    if (!user) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing user',
        });
    }

    const locale = getLocale(event);

    if (dark === '1') {
        await db.get(SQL`
                UPDATE profiles
                SET cardDark = ''
                WHERE userId=${user.id} AND locale=${locale} AND cardDark IS NULL
            `);
    } else {
        await db.get(SQL`
                UPDATE profiles
                SET card = ''
                WHERE userId=${user.id} AND locale=${locale} AND card IS NULL
            `);
    }

    await auditLog(auditDb, { user, rawUser }, 'profile/requested_card_image');

    return 'OK';
});
