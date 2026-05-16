import { getLocale } from '#server/data.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    if (!user || !user.mfa) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await disableMfa(db, user);

    const token = await issueAuthentication(db, getLocale(event), user);

    await auditLog(event, 'auth/mfa_disabled');
    setCookie(event, 'token', token, longtimeCookieSetting);
    return { token };
});
