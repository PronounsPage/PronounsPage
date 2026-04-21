import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import { MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const { user } = await useAuthentication(event);
    if (!user) {
        throw createError({ status: 401, statusText: 'Unauthorised' });
    }

    const flyerId = getRouterParam(event, 'id');
    const reaction = getRouterParam(event, 'reaction')!;

    if (!Object.hasOwn(MUTUAL_AID_REACTIONS, reaction)) {
        throw createError({ statusCode: 400, statusText: 'Invalid reaction' });
    }

    const db = useDatabase(event);

    const result = await db.get<{ changes: number }>(SQL`
        DELETE FROM aid_flyer_reaction
        WHERE flyerId = ${flyerId} AND userId = ${user.id} AND type = ${reaction}
        RETURNING 1
    `);

    if (!result) {
        throw createError({ statusCode: 404, statusText: 'Reaction not found' });
    }

    await auditLog(event, 'mutual-aid/reaction-removed', { flyerId, reaction });
});
