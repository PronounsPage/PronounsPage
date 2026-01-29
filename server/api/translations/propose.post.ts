import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { findAdmins } from '~~/server/admin.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadTranslator } from '~~/server/data.ts';
import { deduplicateEmailPreset } from '~~/server/express/user.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!user) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const locale = getLocale(event);
    const body = await readBody(event);
    const db = useDatabase(event);
    for (const [tKey, tValue] of Object.entries(body.changes)) {
        // TODO single insert
        await db.get(SQL`INSERT INTO translations (id, locale, tKey, tValue, status, author_id)
                             VALUES (${ulid()}, ${locale},
                                     ${tKey}, ${JSON.stringify(tValue)},
                                     ${TRANSLATION_STATUS.AWAITING}, ${user.id})`);
    }

    await auditLog({ user, auditDb: event.context.auditDb }, 'translations/proposed', {
        locale,
        autoApproved: isGranted(PermissionAreas.Translations),
        changes: body.changes,
    });

    for (const { email } of await findAdmins(db, locale, PermissionAreas.Translations)) {
        await deduplicateEmailPreset(db, email, 'translationProposed', await loadTranslator(locale), { locale });
    }
});
