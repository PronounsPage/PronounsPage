import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    const locale = getRouterParam(event, 'locale') as string;

    if (!user) {
        throw createError({
            statusCode: 400,
            statusText: 'Missing user',
        });
    }

    await db.get(
        SQL`DELETE FROM profiles WHERE userId = ${user.id} AND locale = ${locale}`,
    );

    await auditLog(auditDb, { user, rawUser }, 'profile/deleted', { locale });

    return await fetchProfiles(db, locale as LocaleCode, user.username, true);
});
