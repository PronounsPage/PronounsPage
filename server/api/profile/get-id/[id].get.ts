export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id', { decode: true });
    const query = getQuery(event);
    return await event.$fetch(`/api/public/${query.version ?? 'v2'}/profile/get-id/${id}`);
});
