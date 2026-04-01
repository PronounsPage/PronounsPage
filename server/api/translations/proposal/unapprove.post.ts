import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Translations);

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    await db.get(SQL`UPDATE translations SET status = ${TranslationStatus.Awaiting} WHERE id = ${body.id}`);

    await auditLog(event, 'translations/unapproved', { locale, id: body.id });
});
