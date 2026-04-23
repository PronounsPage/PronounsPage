export default defineEventHandler(async (event) => {
    return sendRedirect(event, 'https://docs.api.pronouns.page/', 301);
});
