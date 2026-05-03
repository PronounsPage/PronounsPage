export default defineEventHandler(async (event) => {
    const term = getRouterParam(event, 'term');
    return await event.$fetch(`/api/public/v2/inclusive/search/${term}`);
});
