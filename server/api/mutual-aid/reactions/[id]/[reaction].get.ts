import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import { MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const flyerId = getRouterParam(event, 'id');
    const reaction = getRouterParam(event, 'reaction')!;

    if (!Object.hasOwn(MUTUAL_AID_REACTIONS, reaction)) {
        throw createError({ statusCode: 400, statusText: 'Invalid reaction' });
    }

    const db = useDatabase(event);

    return db.all<{ username: string; comment: string | null }>(SQL`
        SELECT u.username, r.comment
        FROM aid_flyer_reaction r
        JOIN users u ON r.userId = u.id
        JOIN aid_flyer f ON r.flyerId = f.id
        WHERE r.flyerId = ${flyerId}
          AND r.type = ${reaction}
          AND f.locale = ${locale}
          AND f.deleted = 0
        ORDER BY r.id ASC
    `);
});
