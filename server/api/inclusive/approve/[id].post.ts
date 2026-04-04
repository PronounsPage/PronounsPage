import { getLocale, loadConfig } from '#server/data.ts';
import { approveInclusiveEntry } from '#server/inclusive.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Inclusive);

    const id = getRouterParam(event, 'id', { decode: true })!;
    const db = useDatabase(event);
    await approveInclusiveEntry(db, id, locale);

    await auditLog(event, 'inclusive/approved', { id });
});
