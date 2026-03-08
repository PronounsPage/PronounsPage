import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Code);

    const locale = getLocale(event);
    const db = useDatabase(event);

    await db.get(SQL`UPDATE translations SET status = ${TranslationStatus.Merged}
        WHERE locale = ${locale} AND status = ${TranslationStatus.Approved}`);

    await auditLog(event.context.auditDb, { user }, 'translations/merged', { locale });
});
