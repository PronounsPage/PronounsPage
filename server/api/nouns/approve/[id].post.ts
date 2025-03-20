import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';
import { approveNounEntry } from '~/server/nouns.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('nouns')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveNounEntry(db, id, getLocale(event));

    await auditLog({ user }, 'nouns/approved', { id });
});
