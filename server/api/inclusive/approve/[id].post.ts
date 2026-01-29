import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveInclusiveEntry } from '~~/server/inclusive.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Inclusive);

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase(event);
    await approveInclusiveEntry(db, id, locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'inclusive/approved', { id });
});
