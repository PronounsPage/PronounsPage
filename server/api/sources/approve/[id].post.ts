import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveSourceEntry } from '~~/server/sources.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Sources);

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase(event);

    await approveSourceEntry(db, id, locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'sources/approved', { id });
});
