import { auditLog } from '~/server/audit.ts';
import { getLocale, loadConfig } from '~/server/data.ts';
import { approveNounEntry } from '~/server/nouns.ts';
import { PermissionAreas } from '~/src/helpers.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'nouns');

    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Nouns)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveNounEntry(db, id, locale);

    await auditLog({ user }, 'nouns/approved', { id });
});
