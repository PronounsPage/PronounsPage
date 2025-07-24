import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '~/server/audit.ts';
import { getLocale, loadConfig } from '~/server/data.ts';
import { approveNounEntry } from '~/server/nouns.ts';
import { isAllowedToPost } from '~/server/user.ts';
import { PermissionAreas } from '~/src/helpers.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'nouns');

    const { user, isGranted } = await useAuthentication(event);
    const db = useDatabase();

    if (!user || !await isAllowedToPost(db, user)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const body = await readBody(event);

    const id = ulid();
    await db.get(SQL`
        INSERT INTO nouns (
            id, masc, fem, neutr, nb, mascPl, femPl, neutrPl, nbPl,
            categories, sources, approved, base_id, locale, author_id
        )
        VALUES (
            ${id},
            ${body.masc.join('|')}, ${body.fem.join('|')}, ${body.neutr.join('|')}, ${body.nb.join('|')},
            ${body.mascPl.join('|')}, ${body.femPl.join('|')}, ${body.neutrPl.join('|')}, ${body.nbPl.join('|')},
            ${body.categories.join('|')},
            ${body.sources ? body.sources.join(',') : null},
            0, ${body.base}, ${locale}, ${user.id}
        )
    `);
    await auditLog({ user }, 'nouns/submitted', body);

    if (isGranted(PermissionAreas.Nouns)) {
        await approveNounEntry(db, id, locale);
        await auditLog({ user }, 'nouns/approved', { id });
    }

    setResponseStatus(event, 201, 'Created');
});
