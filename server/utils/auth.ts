import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import avatar from '#server/avatar.ts';
import { lookupBanArchive } from '#server/ban.ts';
import { getLocale } from '#server/data.ts';
import type { Database } from '#server/db.ts';
import jwt from '#server/jwt.ts';
import { lookup as socialLookup } from '#server/social.ts';
import { getLocaleUrls } from '#shared/domain.ts';
import { isGrantedForUser, now, PermissionAreas } from '#shared/helpers.ts';
import type { Authenticator, User } from '#shared/user.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export type IsGrantedFn = (area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode | '*') => boolean;

export const useAuthentication = async (event: H3Event) => {
    let rawUser = undefined;

    const authorizationHeader = getHeader(event, 'authorization');
    if (authorizationHeader && authorizationHeader.startsWith('Bearer ')) {
        rawUser = await jwt.validate<User>(getLocale(event), authorizationHeader.substring(7));
    } else {
        const tokenCookie = getCookie(event, 'token');
        if (tokenCookie && tokenCookie !== 'null') {
            rawUser = await jwt.validate<User>(getLocale(event), tokenCookie);
        }
    }

    const user = rawUser?.authenticated ? rawUser : null;
    const requestedLocale = getLocale(event);
    const isGranted: IsGrantedFn = (area = PermissionAreas.Null, locale = requestedLocale) => {
        if (!user) {
            return false;
        }
        return Array.isArray(area)
            ? area.some((area) => isGrantedForUser(user, locale, area))
            : isGrantedForUser(user, locale, area);
    };
    return { rawUser, user, isGranted };
};

export const checkPermission = (isGranted: IsGrantedFn, area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode | '*') => {
    if (!isGranted(area, locale)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }
};

export type UserMfa<T> = T & {
    mfa: boolean;
    mfaRequired?: boolean;
    authenticated?: boolean;
};

export const addMfaInfo = async <T extends Pick<UserRow, 'id'>>(
    db: Database,
    user: T,
    guard = false,
): Promise<UserMfa<T>> => {
    const auths = await findAuthenticatorsByUser(db, user, 'mfa_secret');
    const userMfa: UserMfa<T> = {
        ...user,
        mfa: auths.length > 0,
    };
    if (auths.length && guard) {
        userMfa.mfaRequired = true;
        userMfa.authenticated = false;
    }
    return userMfa;
};

export const disableMfa = async (db: Database, user: Pick<UserRow, 'id'>) => {
    for (const authenticator of [
        ...(await findAuthenticatorsByUser(db, user, 'mfa_secret')),
        ...(await findAuthenticatorsByUser(db, user, 'mfa_recovery')),
    ]) {
        await invalidateAuthenticator(db, authenticator.id);
    }
};

export const saveAuthenticator = async (
    event: H3Event,
    type: string,
    user: Pick<UserRow, 'id' | 'username'> & Partial<Pick<UserRow, 'socialLookup'>>,
    payload: Record<string, string> | string,
    validForMinutes: number | null = null,
) => {
    const db = useDatabase(event);
    const recordPayload = payload as Record<string, string>;
    if (!user && await lookupBanArchive(db, type, recordPayload)) {
        throw new Error('banned');
    }
    const id = ulid();
    await db.get(SQL`INSERT INTO authenticators (id, userId, type, payload, validUntil) VALUES (
        ${id},
        ${user ? user.id : null},
        ${type},
        ${JSON.stringify(payload)},
        ${validForMinutes ? now() + validForMinutes * 60 : null}
    )`);
    if (user && user.socialLookup) {
        await saveAuthenticatorSocialLookup(db, {
            userId: user.id,
            type,
            payload,
        });
    }
    await auditLog(event, 'auth/saved_authenticator', {
        type,
        payloadId: recordPayload.id || undefined,
        name: recordPayload.name || undefined,
        username: recordPayload.username || undefined,
        email: recordPayload.email || undefined,
        from: recordPayload.from || undefined,
        to: recordPayload.to || undefined,
    });
    return id;
};

export const findAuthenticatorById = async (
    db: Database,
    id: string,
    type: string,
): Promise<Authenticator | undefined> => {
    const authenticator = await db.get<AuthenticatorRow>(SQL`SELECT * FROM authenticators
        WHERE id = ${id}
        AND type = ${type}
        AND (validUntil IS NULL OR validUntil > ${now()})
    `);

    if (authenticator === undefined) {
        return undefined;
    }

    return {
        ...authenticator,
        payload: JSON.parse(authenticator.payload),
    };
};

export const findAuthenticatorsByUser = async (
    db: Database,
    user: Pick<User, 'id'>,
    type: string | undefined = undefined,
): Promise<Authenticator[]> => {
    let query = SQL`
        SELECT * FROM authenticators
        WHERE userId = ${user.id}
    `;
    if (type) {
        query = query.append(SQL`AND type = ${type} `);
    }
    query = query.append(SQL`AND (validUntil IS NULL OR validUntil > ${now()})`);

    const authenticators = await db.all<AuthenticatorRow>(query);

    return authenticators.map((a) => ({
        ...a,
        payload: JSON.parse(a.payload),
    }));
};

export const findLatestEmailAuthenticator = async (
    db: Database,
    email: string,
    type: string,
): Promise<Authenticator | undefined> => {
    const authenticator = await db.get<AuthenticatorRow>(SQL`SELECT * FROM authenticators
        WHERE payload LIKE ${`%"email":"${email}"%`}
        AND type = ${type}
        AND (validUntil IS NULL OR validUntil > ${now()})
        ORDER BY id DESC
    `);

    if (authenticator === undefined) {
        return undefined;
    }

    return {
        ...authenticator,
        payload: JSON.parse(authenticator.payload),
    };
};

export const invalidateAuthenticator = async (db: Database, id: string) => {
    await db.get(SQL`UPDATE authenticators
        SET validUntil = ${now()}
        WHERE id = ${id}
    `);
};

export const invalidateAuthenticatorsOfType = async (db: Database, userId: string, type: string) => {
    await db.get(SQL`UPDATE authenticators
        SET validUntil = ${now()}
        WHERE userId = ${userId}
            AND type = ${type}
    `);
};

export const issueAuthentication = async (
    db: Database,
    locale: LocaleCode,
    user: Pick<UserRow, 'email'>,
    fetch = true,
    guardMfa = false,
    extend: unknown = undefined,
) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let userAuthentication: any = fetch ? await fetchOrCreateUser(db, user) : user;

    if (userAuthentication.mfa === undefined && userAuthentication.id) {
        userAuthentication = await addMfaInfo(db, userAuthentication, guardMfa);
    }

    if (!userAuthentication.mfaRequired) {
        userAuthentication.authenticated = true;
    }

    userAuthentication.avatar = await avatar(db, userAuthentication);
    delete userAuthentication.suspiciousChecked;
    delete userAuthentication.bannedBy;
    delete userAuthentication.banSnapshot;
    delete userAuthentication.timesheets;

    if (extend) {
        userAuthentication = {
            ...userAuthentication,
            ...extend,
        };
    }

    return await jwt.sign(locale, userAuthentication satisfies User);
};

export const MAX_LOGIN_ATTEMPTS_COUNT = 3;
export const MAX_LOGIN_ATTEMPTS_BLOCK_MS = 60 * 60 * 1000;

export const fetchLoginAttempts = async (db: Database, userId: string) => {
    const user = await db.get<Pick<UserRow, 'loginAttempts'>>(SQL`
        SELECT loginAttempts FROM users WHERE id = ${userId}
    `);

    const chunks = (user?.loginAttempts || '0|0').split('|');
    let attemptCount = parseInt(chunks[0]);
    let firstAttemptAt: Date | null = new Date(parseInt(chunks[1]));

    if (firstAttemptAt.getTime() < new Date().getTime() - MAX_LOGIN_ATTEMPTS_BLOCK_MS) {
        attemptCount = 0;
        firstAttemptAt = null;
    }

    return { attemptCount, firstAttemptAt, block: attemptCount >= MAX_LOGIN_ATTEMPTS_COUNT };
};

export const saveLoginAttempts = async (
    db: Database,
    userId: string,
    attemptCount: number,
    firstOneAt: Date,
): Promise<void> => {
    const loginAttempts = `${attemptCount}|${firstOneAt.getTime()}`;
    await db.get(SQL`UPDATE users SET loginAttempts = ${loginAttempts} WHERE id = ${userId}`);
};

export const universalLoginHeadersMiddleware = (event: H3Event) => {
    const origin = getHeader(event, 'origin');
    const localeUrls = Object.values(getLocaleUrls(process.env.NUXT_PUBLIC_DOMAIN_BASE));

    if (origin && localeUrls.includes(origin)) {
        const headers = [
            ['Access-Control-Allow-Origin', origin],
            ['Access-Control-Allow-Methods', 'GET, POST, OPTIONS'],
            ['Access-Control-Allow-Headers', 'Content-Type, Authorization'],
        ];
        headers.forEach(([key, value]) => {
            setHeader(event, key, value);
        });
    }

    clearResponseHeaders(event, ['X-Frame-Options']);

    return event;
};

export const saveAuthenticatorSocialLookup = async (
    db: Database,
    authenticator: Pick<Authenticator, 'userId' | 'type' | 'payload'>,
) => {
    if (socialLookup[authenticator.type] === undefined) {
        return;
    }
    for (const field of socialLookup[authenticator.type]) {
        const identifier = (authenticator.payload as Record<string, string>)[field];
        if (identifier === undefined) {
            continue;
        }
        await db.get(SQL`INSERT INTO social_lookup (userId, provider, identifier) VALUES (
            ${authenticator.userId},
            ${authenticator.type},
            ${identifier}
        )`);
    }
};
