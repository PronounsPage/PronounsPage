import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Code);

    const locale = getLocale(event);
    const db = useDatabase(event);

    await db.get(SQL`UPDATE translations SET status = ${TranslationStatus.Merged}
        WHERE locale = ${locale} AND status = ${TranslationStatus.Approved}`);

    await auditLog(event, 'translations/merged', { locale });
});
