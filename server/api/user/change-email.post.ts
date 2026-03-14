import SQL from 'sql-template-strings';

import { validateCaptcha } from '#server/captcha.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import mailer from '#server/mailer.ts';
import { makeId } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const body = await readBody(event);

    if (!user || user.bannedReason || isSpam(body.email || '')) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    if (!await validateEmail(normaliseUsername(body.email))) {
        await auditLog(event, 'auth/email_invalid', { email: body.email });
        return { error: 'user.account.changeEmail.invalid' };
    }

    const dbUser = await db.get(SQL`SELECT * FROM users WHERE lower(trim(email)) = ${normaliseUsername(body.email)}`);
    if (dbUser) {
        return { error: 'user.account.changeEmail.taken' };
    }

    const locale = getLocale(event);

    if (!body.authId) {
        if (!await validateCaptcha(body.captchaToken)) {
            return { error: 'captcha.invalid' };
        }

        const payload = {
            from: user.email,
            to: normaliseUsername(body.email),
            code: makeId(6, '0123456789'),
        };

        const authId = await saveAuthenticator(db, auditDb, 'changeEmail', user, payload, 15);

        await mailer(payload.to, 'confirmCode', await loadTranslator(locale), { code: payload.code });

        await auditLog(event, 'auth/change_email_requested', {
            from: user.email,
            to: normaliseUsername(body.email),
        });

        return { authId };
    }

    const authenticator = await findAuthenticatorById(db, body.authId, 'changeEmail');
    if (!authenticator) {
        return { error: 'user.tokenExpired' };
    }

    if ((authenticator.payload as Record<string, string>).code !== normaliseUsername(body.code)) {
        return { error: 'user.code.invalid' };
    }

    await invalidateAuthenticator(db, authenticator.id);

    await db.get(SQL`
            UPDATE users
            SET email = ${(authenticator.payload as Record<string, string>).to}
            WHERE id = ${user.id}
        `);
    user.email = (authenticator.payload as Record<string, string>).to!;

    await auditLog(event, 'auth/changed_email', {
        from: (authenticator.payload as Record<string, string>).from,
        to: (authenticator.payload as Record<string, string>).to,
    });

    return { token: await issueAuthentication(db, getLocale(event), user) };
});
