import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { findAdmins } from '~~/server/admin.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadTranslator } from '~~/server/data.ts';
import { deduplicateEmailPreset } from '~~/server/express/user.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Translations);

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    await db.get(SQL`UPDATE translations SET status = ${TRANSLATION_STATUS.APPROVED} WHERE id = ${body.id}`);

    for (const { email } of await findAdmins(db, locale, PermissionAreas.Code)) {
        await deduplicateEmailPreset(db, email, 'translationToMerge', await loadTranslator(locale), { locale });
    }

    await auditLog({ user, auditDb: event.context.auditDb }, 'translations/accepted', { locale, id: body.id });
});
