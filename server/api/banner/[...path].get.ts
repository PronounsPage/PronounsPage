export default defineEventHandler(async (event) => {
    const path = getRouterParam(event, 'path');
    return await event.$fetch(`/api/public/v3/banner/${path}`);
});
