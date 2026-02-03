import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Code);

    const key = getRouterParam(event, 'key');
    if (key === undefined) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }
    return await useStorage().getItemRaw(key);
});
