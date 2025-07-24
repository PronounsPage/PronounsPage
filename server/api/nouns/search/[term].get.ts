import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '~/server/data.ts';
import { addVersions } from '~/server/nouns.ts';
import { PermissionAreas } from '~/src/helpers.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);

    const term = `%${getRouterParam(event, 'term')}%`;
    const db = useDatabase();
    return await addVersions(db, isGranted, locale, await db.all(SQL`
        SELECT n.*, u.username AS author FROM nouns n
        LEFT JOIN users u ON n.author_id = u.id
        WHERE n.locale = ${locale}
        AND n.approved >= ${isGranted(PermissionAreas.Nouns) ? 0 : 1}
        AND n.deleted = 0
        AND (
            n.masc like ${term} OR
            n.fem like ${term} OR
            n.neutr like ${term} OR
            n.nb like ${term} OR
            n.mascPl like ${term} OR
            n.femPl like ${term} OR
            n.neutrPl like ${term} OR
            n.nbPl like ${term}
        )
        ORDER BY n.approved, n.masc
    `));
});
