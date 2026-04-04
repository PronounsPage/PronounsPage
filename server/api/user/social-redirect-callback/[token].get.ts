import { getLocale, loadConfig } from '#server/data.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const config = await loadConfig(getLocale(event));
    const token = getRouterParam(event, 'token', { decode: true });
    setCookie(
        event,
        'token',
        token!,
        longtimeCookieSetting,
    );
    return await sendRedirect(event, `/${config.user.route}`);
});
