import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';
import { approveInclusiveEntry } from '~/server/inclusive.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('inclusive')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveInclusiveEntry(db, id, getLocale(event));

    await auditLog({ user }, 'inclusive/approved', { id });
});
