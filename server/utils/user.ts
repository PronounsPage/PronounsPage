/* eslint-disable camelcase */
import { promises as dnsPromises } from 'dns';

import type { H3Event } from 'h3';
import { SQL } from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import avatar from '#server/avatar.ts';
import { lookupBanArchive } from '#server/ban.ts';
import { getLocale } from '#server/data.ts';
import type { Database } from '#server/db.ts';
import jwt from '#server/jwt.ts';
import mailer from '#server/mailer.ts';
import {
    config as socialLoginConfig,
    lookup as socialLookup,
} from '#server/social.ts';
import { getLocaleUrls } from '#shared/domain.ts';
import {
    now,
    newDate,
} from '#shared/helpers.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { User, Authenticator } from '#shared/user.ts';
import { usernameUnsafeRegex } from '#shared/username.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export interface UserRow {
    id: string;
    username: string;
    email: string;
    roles: string;
    avatarSource: string | null;
    bannedReason: string | null;
    suspiciousChecked: number;
    usernameNorm: string | null;
    bannedTerms: string | null;
    bannedBy: string | null;
    lastActive: number | null;
    banSnapshot: string | null;
    inactiveWarning: number | null;
    adminNotifications: number;
    loginAttempts: string | null;
    timesheets: string | null;
    socialLookup: number;
    personally: string | null;
}

export interface AuthenticatorRow {
    id: string;
    userId: string | null;
    type: string;
    payload: string;
    validUntil: number | null;
}

export const isSpam = (email: string): boolean => {
    const noDots = email.replace(/\./g, '');
    return noDots === 'javierfranciscotmp@gmailcom' ||
        noDots === 'leahmarykathryntmp@gmailcom' ||
        noDots === 'janeesevictorjh@gmail.com' ||
        email.includes('dogazu') ||
        email.includes('narodowcy.net') ||
        email.length > 128;
};

export const replaceExtension = (username: string): string => username
    // nuxt tries to serve those requests as files, not pages
    .replace(/\.(txt|jpg|jpeg|png|pdf|gif|bmp|doc|docx|csv|js|css|html|mp3|mp4|wav)$/i, '_$1')
    .replace(/\.$/, '_') // trailing dots get ignored by auto-linkers on external pages
;

export const saveAuthenticator = async (
    db: Database,
    auditDb: Database,
    type: string,
    user: Pick<UserRow, 'id' | 'username'> & Partial<Pick<UserRow, 'socialLookup'>>,
    payload: Record<string, string> | string,
    validForMinutes: number | null = null,
) => {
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
    await auditLog(auditDb, { user }, 'auth/saved_authenticator', {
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

export const defaultUsername = async (db: Database, email: string) => {
    const base = normaliseUsername(replaceExtension(email.substring(0, email.includes('@') ? email.indexOf('@') : email.length)
        .padEnd(4, '0')
        .substring(0, 14)
        .replace(usernameUnsafeRegex, '_')));

    const conflicts = (await db.all<Pick<User, 'usernameNorm'>>(SQL`
        SELECT usernameNorm FROM users WHERE usernameNorm LIKE ${`${normaliseUsername(base)}%`}
    `)).map(({ usernameNorm }) => usernameNorm);

    let c = 0;
    while (true) {
        const proposal = base + (c || '');
        if (!conflicts.includes(proposal)) {
            return proposal;
        }
        c++;
    }
};

export const fetchOrCreateUser = async (
    db: Database,
    user: Pick<UserRow, 'email'> & { name?: string; username?: string },
    avatarSource = 'gravatar',
) => {
    let dbUser: Partial<UserRow> & { avatar?: string } | undefined = user.email
        ? await db.get(SQL`SELECT * FROM users WHERE email = ${normaliseUsername(user.email)}`)
        : await db.get(SQL`SELECT * FROM users WHERE usernameNorm = ${normaliseUsername(user.username!)}`);
    if (!dbUser) {
        dbUser = {
            id: ulid(),
            username: await defaultUsername(db, user.name || user.email),
            email: normaliseUsername(user.email),
            roles: '',
            avatarSource,
        };
        await db.get(SQL`INSERT INTO users(id, username, usernameNorm, email, roles, avatarSource, lastActive)
            VALUES (
                ${dbUser.id},
                ${dbUser.username},
                ${normaliseUsername(dbUser.username as string)},
                ${dbUser.email},
                ${dbUser.roles},
                ${dbUser.avatarSource},
                ${+newDate()}
            )`);
    }

    dbUser.avatar = await avatar(db, dbUser as UserRow);

    return dbUser;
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

export const validateHasMxRecords = async (domain: string): Promise<boolean> => {
    const dns = new dnsPromises.Resolver();
    try {
        const addresses = await dns.resolveMx(domain);
        return addresses.length > 0;
    } catch (e) {
        return false;
    }
};

export const validateEmail = async (email: string): Promise<boolean> => {
    email = normaliseUsername(String(email));
    // eslint-disable-next-line no-useless-escape
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (email.endsWith('.oauth') || !re.test(email)) {
        return false;
    }

    const domain = email.split('@')[1];
    const domainParts = domain.split('.');
    for (let i = 0; i < domainParts.length - 1; i++) {
        const parentDomain = domainParts.slice(i).join('.');
        if (await validateHasMxRecords(parentDomain)) {
            return true;
        }
    }

    return false;
};

export const deduplicateEmail = async (
    db: Database,
    email: string,
    cbSuccess: () => Promise<void>,
    cbFail: (() => Promise<void>) | undefined,
    ttl = 5 * 60,
): Promise<void> => {
    const count = (await db.get<{ c: number }>(SQL`
        SELECT COUNT(*) AS c FROM emails WHERE email = ${email} AND sentAt >= ${now() - ttl}
    `))!.c;
    if (count > 0) {
        console.error(`Duplicate email requests for ${email}`);
        if (cbFail) {
            await cbFail();
        }
        return;
    }
    await cbSuccess();
    await db.get(SQL`INSERT INTO emails (email, sentAt) VALUES (${email}, ${now()});`);
};

export const deduplicateEmailPreset = async (
    db: Database,
    email: string,
    template: string,
    translator: Translator,
    params = {},
    ttl = 5 * 60,
) => {
    await deduplicateEmail(
        db,
        email,
        async () => {
            mailer(email, template, translator, params);
        },
        async () => {
        },
        ttl,
    );
};

export const resetCards = async (db: Database, id: string): Promise<void> => {
    await db.get(SQL`UPDATE profiles SET card = null, cardDark = null WHERE userId = ${id}`);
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

export const normaliseUsername = (s: string): string => s.trim().toLowerCase();

export const fetchUserByUsername = async (db: Database, username: string) => {
    return await db.get<Pick<UserRow, 'id' | 'email'>>(
        SQL`SELECT id, email FROM users WHERE usernameNorm = ${normaliseUsername(username)}`,
    );
};

export const loadCurrentUser = async (event: H3Event) => {
    const db = useDatabase(event);
    const { user } = await useAuthentication(event);
    const { no_cookie } = getQuery(event);
    if (!user) {
        if (no_cookie === undefined) {
            deleteCookie(event, 'token');
        }
        return null;
    }

    type UserRowOptionalTimesheets = (Omit<UserRow, 'timesheets'> & Partial<Pick<UserRow, 'timesheets'>>);
    const dbUser: UserRowOptionalTimesheets | undefined = await db.get<UserRow>(SQL`
        SELECT * FROM users WHERE id = ${user!.id}
    `);

    if (!dbUser) {
        deleteCookie(event, 'token');
        return null;
    }

    delete dbUser.timesheets;

    const locale = getLocale(event);

    const token = await issueAuthentication(db, locale, dbUser, false);

    if (no_cookie === undefined) {
        setCookie(event, 'token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 365, // 1 year
        });
    }

    return { ...user, token };
};

export const isAllowedToPost = async (db: Database, user: User | null): Promise<boolean> => {
    if (!user) {
        return false;
    }
    const dbUser = await db.get<Pick<User, 'bannedReason'>>(SQL`SELECT bannedReason FROM users WHERE id = ${user.id}`);
    return !!dbUser && !dbUser.bannedReason;
};

export const normaliseExternalId = (id: string): string => id
    .replace(/@/g, '_')
    .replace(/^https?:\/\//, '')
    .replace(new RegExp('/', 'g'), '_');

export const isValidAvatarSource = (source: string | null): boolean => {
    if (source === null) {
        return true;
    }

    if (process.env.NUXT_PUBLIC_CLOUDFRONT && source.startsWith(`${process.env.NUXT_PUBLIC_CLOUDFRONT}/`)) {
        return true;
    }

    if (source === 'gravatar') {
        return true;
    }

    if (Object.keys(socialLoginConfig).includes(source)) {
        return true;
    }

    return false;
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
