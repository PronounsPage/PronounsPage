import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';
import { issueAuthentication } from '#server/utils/user.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    if (!user || !user.mfa) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await disableMfa(db, user);

    const token = await issueAuthentication(db, getLocale(event), user);

    await auditLog(auditDb, { user, rawUser }, 'auth/mfa_disabled');
    setCookie(event, 'token', token, longtimeCookieSetting);
    return { token };
});
