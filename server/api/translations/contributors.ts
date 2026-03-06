import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { TRANSLATION_STATUS } from '~~/locale/translations.ts';
import { getLocale } from '~~/server/data.ts';

interface Contributor {
    username: string;
    isMember: boolean;
    count: number;
}

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Translations, PermissionAreas.Code]);

    const locale = getLocale(event);
    const db = useDatabase(event);
    const contributors: Contributor[] = [];
    const translationCountByContributor = db.all<{ author_id: string; c: number }>(SQL`
        SELECT author_id, count(*) AS c FROM translations
            WHERE locale = ${locale} AND status >= ${TRANSLATION_STATUS.APPROVED}
            GROUP BY author_id
    `);
    for (const { author_id: authorId, c } of await translationCountByContributor) {
        const authorInfo = await db.get<{ username: string; roles: string }>(SQL`
            SELECT username, roles FROM users WHERE id=${authorId}
        `);
        if (!authorInfo) {
            continue;
        }
        contributors.push({
            username: authorInfo.username,
            isMember: !!authorInfo.roles,
            count: c,
        });
    }

    return contributors;
});
