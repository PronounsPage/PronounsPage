import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';
import { approveTermEntry } from '~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('terms')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveTermEntry(db, id, getLocale(event));

    await auditLog({ user }, 'terms/approved', { id });
});
