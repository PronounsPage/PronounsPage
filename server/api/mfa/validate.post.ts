import speakeasy from 'speakeasy';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';
import { env } from '#server/env.ts';
import {
    findAuthenticatorsByUser,
    issueAuthentication,
    fetchLoginAttempts,
    saveLoginAttempts,
} from '#server/express/user.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const body = await readBody(event);

    if (!rawUser || !rawUser.mfaRequired) {
        await auditLog(auditDb, { user, rawUser }, 'auth/mfa_token_expired');
        return {
            error: 'user.tokenExpired',
        };
    }

    const locale = getLocale(event);
    if (body.recovery) {
        for (const authenticator of await findAuthenticatorsByUser(
            db,
            rawUser,
            'mfa_recovery',
        )) {
            if (authenticator.payload === body.code.trim()) {
                await disableMfa(db, rawUser);

                const token = await issueAuthentication(
                    db,
                    locale,
                    rawUser,
                    true,
                    false,
                    { mfa: false, mfaRequired: false },
                );

                await auditLog(
                    auditDb,
                    { user, rawUser },
                    'auth/mfa_recovery_successful',
                );

                setCookie(event, 'token', token, longtimeCookieSetting);
                return { token };
            }
        }

        await auditLog(auditDb, { user, rawUser }, 'auth/mfa_recovery_failed');
        return { error: 'user.code.invalid' };
    }

    const authenticator = (
        await findAuthenticatorsByUser(db, rawUser, 'mfa_secret')
    )[0];

    const { attemptCount, firstAttemptAt, block } = await fetchLoginAttempts(
        db,
        authenticator.userId!,
    );
    if (block) {
        await auditLog(auditDb, { user, rawUser }, 'auth/mfa_too_many_attempts');
        return { error: 'user.tooManyAttempts' };
    }

    let tokenValidates = speakeasy.totp.verify({
        secret: authenticator.payload as string,
        encoding: 'base32',
        token: normaliseUsername(body.code),
        window: 6,
    });

    if (env === 'development' && normaliseUsername(body.code) === '999999') {
        tokenValidates = true;
    }

    if (!tokenValidates) {
        await saveLoginAttempts(
            db,
            authenticator.userId!,
            attemptCount + 1,
            firstAttemptAt || new Date(),
        );

        await auditLog(auditDb, { user, rawUser }, 'auth/mfa_validation_failed');
        return { error: 'user.code.invalid' };
    }

    const token = await issueAuthentication(db, locale, rawUser, true, false, {
        mfaRequired: false,
    });

    await auditLog(auditDb, { user, rawUser }, 'auth/mfa_validation_successful');

    setCookie(event, 'token', token, longtimeCookieSetting);
    return { token };
});
