import SQL from 'sql-template-strings';

import { lookupBanArchive } from '#server/ban.ts';
import { validateCaptcha } from '#server/captcha.ts';
import { getLocale, loadTranslator } from '#server/data.ts';
import { env } from '#server/env.ts';
import jwt from '#server/jwt.ts';
import mailer from '#server/mailer.ts';
import { makeId, obfuscateEmail } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const db = useDatabase(event);
    const body = await readBody(event);

    if (isSpam(body?.usernameOrEmail || '')) {
        event.node.req.socket.end();
        return;
    }

    if (!await validateCaptcha(body.captchaToken)) {
        return { error: 'captcha.invalid' };
    }

    const locale = getLocale(event);

    let usernameOrEmail = body.usernameOrEmail;

    const isEmail = usernameOrEmail.indexOf('@') > -1;
    let isTest = false;

    if (env === 'development' && usernameOrEmail.endsWith('+')) {
        isTest = true;
        usernameOrEmail = usernameOrEmail.substring(0, usernameOrEmail.length - 1);
    }

    const user = await db.get<UserRow>(
        SQL`SELECT * FROM users WHERE `.append(
            isEmail ? 'email' : 'usernameNorm',
        ).append(
            SQL`= ${Normalise.username(usernameOrEmail)}`,
        ),
    );

    if (!user && !isEmail) {
        return { error: 'user.login.userNotFound' };
    }

    if (user) {
        const { block } = await fetchLoginAttempts(db, user.id);
        if (block) {
            await auditLog(event, 'auth/login_too_many_attempts');
            return { error: 'user.tooManyAttempts' };
        }
    }

    const payload = {
        username: isEmail ? user ? user.username : null : usernameOrEmail,
        email: isEmail ? Normalise.username(usernameOrEmail) : user!.email,
        code: isTest ? '999999' : makeId(6, '0123456789'),
    };

    if (!await validateEmail(payload.email)) {
        await auditLog(event, 'auth/email_invalid', { email: payload.email });
        return { error: 'user.account.changeEmail.invalid' };
    }

    if (!user && await lookupBanArchive(db, 'email', payload)) {
        await auditLog(event, 'auth/blocked_archive_ban');
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    let codeKey: string | null = null;
    if (isTest) {
        codeKey = await saveAuthenticator(event, 'email', user!, payload, 15);
    } else {
        await deduplicateEmail(
            db,
            payload.email,
            async () => {
                codeKey = await saveAuthenticator(event, 'email', user!, payload, 15);

                await mailer(payload.email, 'confirmCode', await loadTranslator(locale), { code: payload.code });

                await auditLog(event, 'auth/requested_email_code', { email: payload.email });
            },
            async () => {
                const auth = await findLatestEmailAuthenticator(db, payload.email, 'email');
                codeKey = auth ? auth.id : null;
                await auditLog(event, 'auth/requested_email_code_duplicate', { email: payload.email });
            },
        );
    }

    return {
        token: await jwt.sign(
            getLocale(event),
            {
                ...payload,
                email: isEmail ? payload.email : null,
                emailObfuscated: obfuscateEmail(payload.email),
                code: null,
                codeKey,
            },
            '15m',
        ),
    };
});
