export default defineEventHandler(async (event) => {
    const username = Normalise.username(getRouterParam(event, 'username', { decode: true })!);
    const query = getQuery(event);
    return await event.$fetch(`/api/public/${query.version ?? 'v2'}/profile/get/${username}`);
});
