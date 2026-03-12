import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Translations);

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    await db.get(SQL`UPDATE translations SET status = ${TranslationStatus.Rejected} WHERE id = ${body.id}`);

    await auditLog(event.context.auditDb, { user }, 'translations/rejected', {
        locale,
        id: body.id,
    });
});
