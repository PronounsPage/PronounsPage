import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Code);

    const locale = getLocale(event);
    const db = useDatabase(event);

    await db.get(SQL`UPDATE translations SET status = ${TRANSLATION_STATUS.MERGED}
        WHERE locale = ${locale} AND status = ${TRANSLATION_STATUS.APPROVED}`);

    await auditLog({ user, auditDb: event.context.auditDb }, 'translations/merged', { locale });
});
