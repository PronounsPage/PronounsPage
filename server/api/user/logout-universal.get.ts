export default defineEventHandler(async (event) => {
    universalLoginHeadersMiddleware(event);

    deleteCookie(event, 'token');
    return 'Token removed';
});
