import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';
import { approveNameEntry } from '~/server/names.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('names')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveNameEntry(db, id, getLocale(event));

    await auditLog({ user }, 'names/approved', { id });
});
