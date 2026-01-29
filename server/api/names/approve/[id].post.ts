import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveNameEntry } from '~~/server/names.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'names');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Names);

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase(event);
    await approveNameEntry(db, id, locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'names/approved', { id });
});
