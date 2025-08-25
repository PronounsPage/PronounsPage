import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Code)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const key = getRouterParam(event, 'key');
    if (key === undefined) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }
    return await useStorage().getItemRaw(key);
});
