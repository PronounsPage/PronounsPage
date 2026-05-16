export default defineEventHandler(async (event) => {
    const dateBase = getRouterParam(event, 'date')!;

    return await event.$fetch(`/api/public/v3/calendar/${dateBase}`);
});
