import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';
import { approveSourceEntry } from '~/server/sources.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('sources')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();

    await approveSourceEntry(db, id, getLocale(event));

    await auditLog({ user }, 'sources/approved', { id });
});
