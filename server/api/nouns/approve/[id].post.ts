import { getLocale, loadConfig } from '#server/data.ts';
import { approveNounEntry } from '#server/nouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Nouns);

    const id = getRouterParam(event, 'id', { decode: true })!;
    const db = useDatabase(event);
    await approveNounEntry(db, id, locale);

    await auditLog(event, 'nouns/approved', { id });
});
