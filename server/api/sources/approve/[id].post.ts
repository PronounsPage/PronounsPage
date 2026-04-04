import { getLocale, loadConfig } from '#server/data.ts';
import { approveSourceEntry } from '#server/sources.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Sources);

    const id = getRouterParam(event, 'id', { decode: true })!;
    const db = useDatabase(event);

    await approveSourceEntry(db, id, locale);

    await auditLog(event, 'sources/approved', { id });
});
