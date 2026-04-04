import { getLocale, loadConfig } from '#server/data.ts';
import { approveNameEntry } from '#server/names.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'names');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Names);

    const id = getRouterParam(event, 'id', { decode: true })!;
    const db = useDatabase(event);
    await approveNameEntry(db, id, locale);

    await auditLog(event, 'names/approved', { id });
});
