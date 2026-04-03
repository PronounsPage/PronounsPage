/* eslint-disable camelcase */
import { promises as dnsPromises } from 'dns';

import type { H3Event } from 'h3';
import { SQL } from 'sql-template-strings';
import { ulid } from 'ulid';

import avatar from '#server/avatar.ts';
import { getLocale } from '#server/data.ts';
import type { Database } from '#server/db.ts';
import mailer from '#server/mailer.ts';
import { config as socialLoginConfig } from '#server/social.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { now, newDate } from '#shared/helpers.ts';
import type { LinkMetadata, Profile } from '#shared/profile.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { User } from '#shared/user.ts';
import { usernameUnsafeRegex } from '#shared/username.ts';
import type { LocaleCode } from '~~/locale/locales';
import type { OpinionWithDescription } from '~~/shared/opinions';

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

export const defaultUsername = async (db: Database, email: string) => {
    const base = Normalise.username(replaceExtension(email.substring(0, email.includes('@') ? email.indexOf('@') : email.length)
        .padEnd(4, '0')
        .substring(0, 14)
        .replace(usernameUnsafeRegex, '_')));

    const conflicts = (await db.all<Pick<User, 'usernameNorm'>>(SQL`
        SELECT usernameNorm FROM users WHERE usernameNorm LIKE ${`${Normalise.username(base)}%`}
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
        ? await db.get(SQL`SELECT * FROM users WHERE email = ${Normalise.username(user.email)}`)
        : await db.get(SQL`SELECT * FROM users WHERE usernameNorm = ${Normalise.username(user.username!)}`);
    if (!dbUser) {
        dbUser = {
            id: ulid(),
            username: await defaultUsername(db, user.name || user.email),
            email: Normalise.username(user.email),
            roles: '',
            avatarSource,
        };
        await db.get(SQL`INSERT INTO users(id, username, usernameNorm, email, roles, avatarSource, lastActive)
            VALUES (
                ${dbUser.id},
                ${dbUser.username},
                ${Normalise.username(dbUser.username as string)},
                ${dbUser.email},
                ${dbUser.roles},
                ${dbUser.avatarSource},
                ${+newDate()}
            )`);
    }

    dbUser.avatar = await avatar(db, dbUser as UserRow);

    return dbUser;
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
    email = Normalise.username(String(email));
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

export const fetchUserByUsername = async (db: Database, username: string) => {
    return await db.get<Pick<UserRow, 'id' | 'email'>>(
        SQL`SELECT id, email FROM users WHERE usernameNorm = ${Normalise.username(username)}`,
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
        setCookie(event, 'token', token, longtimeCookieSetting);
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

type UserIdentifier = { id: string } | { username: string };
export const getUserByValue = async <I extends UserIdentifier>(event: H3Event, identifier: I): Promise<User | undefined> => {
    const db = useDatabase(event);

    const statement = SQL`
        SELECT
            users.id,
            users.username,
            users.email,
            users.avatarSource,
            users.bannedReason,
            users.bannedTerms,
            users.bannedBy,
            users.roles NOT IN ('', '*-external') AS team,
            users.personally
        FROM users
        WHERE 
    `
        .append(
            'id' in identifier
                ? SQL`users.id = ${identifier.id}`
                : SQL`users.usernameNorm = ${Normalise.username(identifier.username)}`,
        );

    return await db.get<User>(statement);
};

type V3Profile = Omit<Partial<Profile>, 'opinions' | 'linkMetadata' | 'verifiedLinks'> & {
    locale: LocaleCode;
    opinions: (OpinionWithDescription & { key: string })[] | undefined;
    linkMetadata: (LinkMetadata & { key: string })[];
    verifiedLinks: ({ key: string; method: string })[];
};

type V3User = Partial<Omit<ProfileRouteReturn, 'profiles'>> & {
    profiles?: V3Profile[];
};

export const parseV3Profile = (profile: Partial<ProfileRouteReturn>): V3User => {
    const subProfiles: V3Profile[] = [];
    for (const [locale, originalProfile] of Object.entries(profile.profiles || {})) {
        const tempProfile = originalProfile as unknown as V3Profile;
        tempProfile.locale = locale as LocaleCode;
        // Map opinions
        if (originalProfile.opinions) {
            tempProfile.opinions = Object
                .entries(originalProfile.opinions)
                .map(([name, data]) => ({ ...data, key: name }));
        }
        // Map link metadata
        if (originalProfile.linksMetadata) {
            tempProfile.linkMetadata = Object
                .entries(originalProfile.linksMetadata)
                .map(([key, data]) => ({ ...data, key }));
        }
        // Map verified links
        if (originalProfile.verifiedLinks) {
            tempProfile.verifiedLinks = Object
                .entries(originalProfile.verifiedLinks)
                .map(([key, method]) => ({ key, method }));
        }
        subProfiles.push(tempProfile);
    }

    return Object.assign(
        profile,
        {
            profiles: subProfiles,
        },
    );
};
