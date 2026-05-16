export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Code);

    const key = getRouterParam(event, 'key');
    if (key === undefined) {
        throw notFound();
    }
    return await useStorage().getItemRaw(key);
});
