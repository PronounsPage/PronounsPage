import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const token = getRouterParam(event, 'token', { decode: true });

    universalLoginHeadersMiddleware(event);

    if (user) {
        return 'Already logged in';
    }

    setCookie(event, 'token', token!, longtimeCookieSetting);
    return 'Token saved';
});
