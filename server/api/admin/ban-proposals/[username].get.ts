import { fetchBanProposals } from '#server/admin.ts';
import { fetchUserByUsername } from '#server/user.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const username = getRouterParam(event, 'username')!;
    const user = await fetchUserByUsername(db, username);

    if (!user) {
        throw createError({
            status: 400,
            statusText: 'No such user',
        });
    }

    return await fetchBanProposals(db, user.id);
});
