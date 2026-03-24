import speakeasy from 'speakeasy';

import { getLocale } from '#server/data.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    if (!user || user.mfa) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const verified = speakeasy.totp.verify({
        secret: body.secret,
        encoding: 'base32',
        token: body.token,
    });

    if (!verified) {
        throw createError({
            statusCode: 400,
            statusText: 'Invalid token',
        });
    }

    await saveAuthenticator(event, 'mfa_secret', user, body.secret);
    const recoveryCodes: string[] = [];
    for (let i = 0; i < 5; i++) {
        const code = speakeasy.generateSecretASCII(24);
        recoveryCodes.push(code);
        await saveAuthenticator(event, 'mfa_recovery', user, code);
    }

    const token = await issueAuthentication(db, getLocale(event), user);

    await auditLog(event, 'auth/mfa_initialised');

    setCookie(event, 'token', token, longtimeCookieSetting);

    return recoveryCodes;
});
