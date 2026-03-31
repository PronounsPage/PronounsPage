import SQL from 'sql-template-strings';

import { getLocale, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Translations);

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    await db.get(SQL`UPDATE translations SET status = ${TranslationStatus.Approved} WHERE id = ${body.id}`);

    for (const { email } of await findAdmins(db, locale, PermissionAreas.Code)) {
        await deduplicateEmailPreset(db, email, 'translationToMerge', await loadTranslator(locale), { locale });
    }

    await auditLog(event, 'translations/accepted', { locale, id: body.id });
});
