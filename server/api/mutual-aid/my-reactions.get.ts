import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import type { MutualAidReactionCategory } from '#shared/mutualAid.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const { user } = await useAuthentication(event);
    if (!user) {
        return {};
    }

    const db = useDatabase(event);

    const rows = await db.all<{
        flyerId: string;
        type: string;
    }>(SQL`
        SELECT r.flyerId, r.type
        FROM aid_flyer_reaction r
        JOIN aid_flyer f ON r.flyerId = f.id
        WHERE r.userId = ${user.id}
          AND f.locale = ${locale}
    `);

    const result: Record<string, MutualAidReactionCategory[]> = {};
    for (const row of rows) {
        (result[row.flyerId] ??= []).push(row.type as MutualAidReactionCategory);
    }
    return result;
});
