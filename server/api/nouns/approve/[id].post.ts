import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveNounEntry } from '~~/server/nouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Nouns);

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase(event);
    await approveNounEntry(db, id, locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'nouns/approved', { id });
});
