import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { getLocale, loadConfig } from '#server/data.ts';
import { MUTUAL_AID_CATEGORIES, MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const { user } = await useAuthentication(event);
    if (!user) {
        throw createError({ status: 401, statusText: 'Unauthorised' });
    }

    const flyerId = getRouterParam(event, 'id');
    const body = await readBody(event);
    const reaction = String(body.reaction ?? '').trim();
    const comment = String(body.comment ?? '').trim() || null;

    if (!Object.hasOwn(MUTUAL_AID_REACTIONS, reaction)) {
        throw createError({ statusCode: 400, statusText: 'Invalid reaction' });
    }

    if (MUTUAL_AID_REACTIONS[reaction].isNegative && !comment) {
        throw createError({ statusCode: 400, statusText: 'Comment required for negative reactions' });
    }

    const db = useDatabase(event);

    const flyer = await db.get<{ category: string; approved: number }>(SQL`
        SELECT category, approved FROM aid_flyer
        WHERE id = ${flyerId} AND locale = ${locale} AND deleted = 0
    `);

    if (!flyer) {
        throw createError({ statusCode: 404, statusText: 'Flyer not found' });
    }

    if (!flyer.approved) {
        throw createError({ statusCode: 403, statusText: 'Flyer not approved' });
    }

    const validReactions = MUTUAL_AID_CATEGORIES[flyer.category]?.reactions ?? [];
    if (!validReactions.includes(reaction)) {
        throw createError({ statusCode: 400, statusText: 'Reaction not valid for this flyer category' });
    }

    const existing = await db.get(SQL`
        SELECT id FROM aid_flyer_reaction
        WHERE flyerId = ${flyerId} AND userId = ${user.id} AND type = ${reaction}
    `);

    if (existing) {
        throw createError({ statusCode: 409, statusText: 'Already reacted' });
    }

    const id = ulid();
    await db.get(SQL`
        INSERT INTO aid_flyer_reaction (id, flyerId, userId, type, comment)
        VALUES (${id}, ${flyerId}, ${user.id}, ${reaction}, ${comment})
    `);

    await auditLog(event, 'mutual-aid/reacted', { flyerId, reaction });

    setResponseStatus(event, 201, 'Created');
});
