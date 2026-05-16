export default defineEventHandler(async (event) => {
    return await event.$fetch(`/api/public/v3/calendar/today`);
});
