export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username', { decode: true })!;
    const user = await fetchUserByUsername(db, username);

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    return await fetchBanProposals(db, user.id);
});
