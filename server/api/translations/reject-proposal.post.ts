import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Translations);

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    await db.get(SQL`UPDATE translations SET status = ${TRANSLATION_STATUS.REJECTED} WHERE id = ${body.id}`);

    await auditLog({ user, auditDb: event.context.auditDb }, 'translations/rejected', {
        locale,
        id: body.id,
    });
});
