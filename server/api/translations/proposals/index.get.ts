import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { getLocale } from '~~/server/data.ts';

interface TranslationProposal {
    id: string;
    tKey: string;
    tValue: string | string[];
    author: string;
    status?: 0 | 1;
}

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Translations, PermissionAreas.Code]);

    const locale = getLocale(event);
    const db = useDatabase(event);

    return (await db.all<{ id: string; tKey: string; tValue: string; author: string }>(SQL`
            SELECT t.id, t.tKey, t.tValue, u.username AS author, t.status
            FROM translations t
                LEFT JOIN users u ON t.author_id = u.id
            WHERE locale = ${locale} AND (
                status = ${TRANSLATION_STATUS.AWAITING} OR
                status = ${TRANSLATION_STATUS.APPROVED}
            )
        `)).map((tp): TranslationProposal => {
        return {
            ...tp,
            tValue: JSON.parse(tp.tValue),
        };
    });
});
