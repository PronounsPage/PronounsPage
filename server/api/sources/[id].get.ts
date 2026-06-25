export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    return await event.$fetch(`/api/public/v2/sources/${id}`);
});
