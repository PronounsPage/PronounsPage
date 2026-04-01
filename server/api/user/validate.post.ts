import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    if (!rawUser || !rawUser.codeKey) {
        return { error: 'user.tokenExpired' };
    }

    const authenticator = await findAuthenticatorById(db, rawUser.codeKey, 'email');
    if (!authenticator) {
        await auditLog(event, 'auth/validate_token_expired');
        return { error: 'user.tokenExpired' };
    }

    const { attemptCount, firstAttemptAt, block } = await fetchLoginAttempts(db, authenticator.userId!);
    if (block) {
        await auditLog(event, 'auth/validate_too_many_attempts');
        return { error: 'user.tooManyAttempts' };
    }

    if ((authenticator.payload as Record<string, string>).code !== Normalise.username(body.code)) {
        await saveLoginAttempts(
            db,
            authenticator.userId!,
            attemptCount + 1,
            firstAttemptAt || new Date(),
        );
        await auditLog(event, 'auth/validate_code_invalid');
        return { error: 'user.code.invalid' };
    }

    await invalidateAuthenticator(db, authenticator.id);

    await auditLog(event, 'auth/validate_code_valid');

    return { token: await issueAuthentication(db, getLocale(event), rawUser, true, true) };
});
