export default defineEventHandler(async (event) => {
    return loadCurrentUser(event);
});
