import SQL from 'sql-template-strings';

import avatar from '#server/avatar.ts';
import { getLocale } from '#server/data.ts';
import type { AidFlyerRow, AidFlyerReactionCountRow } from '#server/utils/mutualAid.ts';
import { now } from '#shared/helpers.ts';
import type { MutualAidFlyer, MutualAidCategory, MutualAidReactionCategory } from '#shared/mutualAid.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const db = useDatabase(event);

    const { isGranted, user: authenticatedUser } = await useAuthentication(event);

    const isAdmin =
        isGranted(PermissionAreas.Users) ||
        isGranted(PermissionAreas.Community);

    const queryParams = getQuery(event);
    const random = queryParams.random ? parseInt(String(queryParams.random), 10) : null;

    // TODO single query?

    let query = SQL`
        SELECT f.id, f.locale, f.category, f.title, f.content, f.link, f.expiresAt, f.approved,
               u.id AS userId, u.username, u.email, u.avatarSource
        FROM aid_flyer f
        LEFT JOIN users u ON f.userId = u.id
        WHERE f.locale = ${locale}
          AND f.deleted = 0
          AND (f.approved >= ${isAdmin ? 0 : 1} OR u.id == ${authenticatedUser?.id})
          AND f.expiresAt > ${now()}
    `;

    if (random !== null) {
        query = query.append(SQL`ORDER BY RANDOM() LIMIT ${random}`);
    } else {
        query = query.append(SQL`ORDER BY f.approved ASC, f.id DESC`);
    }

    const rows = await db.all<AidFlyerRow>(query);

    if (!rows.length) {
        return [];
    }

    const flyerIds = rows.map((r) => r.id);

    const reactionRows = await db.all<AidFlyerReactionCountRow>(SQL`
        SELECT flyerId, type, COUNT(*) AS count
        FROM aid_flyer_reaction
        WHERE flyerId IN (SELECT value FROM json_each(${JSON.stringify(flyerIds)}))
        GROUP BY flyerId, type
    `);

    const reactionsByFlyer = new Map<string, Partial<Record<MutualAidReactionCategory, number>>>();
    for (const row of reactionRows) {
        if (!reactionsByFlyer.has(row.flyerId)) {
            reactionsByFlyer.set(row.flyerId, {});
        }
        reactionsByFlyer.get(row.flyerId)![row.type as MutualAidReactionCategory] = row.count;
    }

    const flyers: MutualAidFlyer[] = await Promise.all(rows.map(async (row) => ({
        id: row.id,
        locale: row.locale as LocaleCode,
        category: row.category as MutualAidCategory,
        title: row.title,
        content: row.content,
        link: new URL(row.link),
        expiresAt: new Date(row.expiresAt * 1000),
        approved: row.approved >= 1,
        user: {
            id: row.userId,
            username: row.username,
            avatar: await avatar(db, { id: row.userId, username: row.username, email: row.email, avatarSource: row.avatarSource }),
        },
        reactions: reactionsByFlyer.get(row.id) ?? {},
    })));

    return flyers;
});
