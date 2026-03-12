/* eslint-disable camelcase */

import fs from 'fs';

import type { ParsedQs } from 'qs';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import avatar from '#server/avatar.ts';
import type { Database } from '#server/db.ts';
import type { AuthenticatorRow, UserRow } from '#server/express/user.ts';
import { rootDir } from '#server/paths.ts';
import { birthdateRange, formatDate, parseDate } from '#shared/birthdate.ts';
import { now, newDate, sha256, PermissionAreas } from '#shared/helpers.ts';
import { normaliseUrl } from '#shared/links.ts';
import type { Opinion } from '#shared/opinions.ts';
import { applyProfileVisibilityRules } from '#shared/profile.ts';
import type {
    LinkMetadata,
    OpinionFormValue,
    Profile,
    RelatedPerson,
    SaveProfilePayload,
    ValueOpinion,
    ProfileVisibility,
} from '#shared/profile.ts';
import { socialProviders } from '#shared/socialProviders.ts';
import { colours, styles } from '#shared/styling.ts';
import type { User } from '#shared/user.ts';
import type { Config } from '~~/locale/config.ts';
import allLocales from '~~/locale/locales.ts';
import type { LocaleCode, LocaleDescription } from '~~/locale/locales.ts';

export interface LinkRow {
    url: string | null;
    expiresAt: number | null;
    favicon: string | null;
    faviconCache: string | null;
    relMe: string | null;
    nodeinfo: string | null;
}

export interface ProfileRow {
    id: string;
    userId: string;
    locale: LocaleCode;
    names: string;
    pronouns: string;
    description: string;
    birthday: string | null;
    links: string;
    flags: string;
    words: string;
    active: number;
    teamName: string | null;
    footerName: string | null;
    footerAreas: string | null;
    customFlags: string;
    card: string | null;
    credentials: string | null;
    credentialsLevel: number | null;
    credentialsName: string | null;
    cardDark: string | null;
    opinions: string;
    timezone: string | null;
    sensitive: string;
    markdown: number | null;
    events: string | null;
    customEvents: string | null;
    lastUpdate: string | null;
    visibility: ProfileVisibility;
}

export interface UserConnectionRow {
    id: string;
    from_profileId: string;
    to_userId: string;
    relationship: string;
}

export const normaliseProfile = (s: string): string => decodeURIComponent(s.trim().toLowerCase());

export const normaliseProfileWithLink = (s: string): string => {
    return normaliseProfile(
        s.replace(/^@/, '').replace(new RegExp('^https://.*?/@'), ''),
    );
};

export const calcAge = (birthday: string): number | null => {
    if (!birthday) {
        return null;
    }

    const now = newDate();
    const birth = parseDate(birthday)!;

    const diff = now.getTime() - birth.getTime();

    return Math.floor(diff / 1000 / 60 / 60 / 24 / 365.25);
};

export const providersWithLinks = Object.keys(socialProviders).filter(
    (p) => socialProviders[p].linkRegex !== undefined,
);

export const domains = [
    'https://pronouns.page',
    ...allLocales.map((l) => l.url),
];

export const verifyLinks = (
    links: string[],
    authenticators: Pick<AuthenticatorRow, 'type' | 'payload'>[],
    username: string,
    linksMetadata: Record<string, LinkMetadata>,
): Record<string, string> => {
    const verifiedLinks: Record<string, string> = {};
    for (const link of links) {
        const linkMetadata = linksMetadata[link];
        if (!linkMetadata || !linkMetadata.relMe) {
            continue;
        }
        for (let relMe of linkMetadata.relMe) {
            if (domains.filter((d) => relMe.startsWith(d)).length === 0) {
                continue;
            }
            try {
                relMe = new URL(relMe).pathname;
            } catch {
                continue;
            }
            if (!relMe.startsWith('/@') && !relMe.startsWith('/u/')) {
                continue;
            }
            relMe = relMe
                .replace(new RegExp('^/@'), '')
                .replace(new RegExp('^/u/'), '');
            if (normaliseProfile(username) === normaliseProfile(relMe)) {
                verifiedLinks[link] = 'relMe';
            }
        }
    }
    for (const provider of providersWithLinks) {
        for (const a of authenticators) {
            if (a.type !== provider) {
                continue;
            }
            const regex = new RegExp(
                socialProviders[a.type].linkRegex!(JSON.parse(a.payload)),
                'i',
            );
            for (const link of links) {
                if (link.match(regex)) {
                    verifiedLinks[link] = provider;
                }
            }
        }
    }

    return verifiedLinks;
};

export interface ProfileProps {
    enabled: boolean;
    default_value: boolean;
    [property: string]: boolean;
}

export class ProfileOptions {
    default_props: ProfileProps = {
        enabled: true,
        default_value: true,
    };

    locale_specific_props: Partial<Record<LocaleCode, ProfileProps>> = {};

    constructor(query_obj: ParsedQs, locales?: LocaleDescription[]) {
        if (query_obj === undefined) {
            return;
        }

        this.default_props = ProfileOptions._parse_props(query_obj.props);

        if (locales) {
            for (const locale of locales) {
                const props = query_obj[`lprops[${locale.code}]`];
                if (props !== undefined) {
                    this.locale_specific_props[locale.code] = ProfileOptions._parse_props(
                        props as string | string[] | ParsedQs | ParsedQs[],
                    );
                }
            }
        }
    }

    static _parse_props(
        raw_param:
            | string
            | string[]
            | ParsedQs
            | ParsedQs[]
            | (string | ParsedQs)[]
            | undefined,
    ) {
        if (raw_param === undefined) {
            return {
                enabled: true,
                default_value: true,
            };
        }
        let properties: string[] = [];
        const default_value = false;
        const obj: Record<string, boolean> = {};
        if (Array.isArray(raw_param)) {
            properties = raw_param as string[];
        } else if (typeof raw_param === 'object') {
            return {
                ...raw_param,
                enabled: true,
                default_value: false,
            };
        } else if (typeof raw_param === 'string') {
            switch (raw_param) {
                case 'none':
                    // Don't show the locale at all
                    return {
                        enabled: false,
                        default_value: false,
                    };
                case 'empty':
                    // Include it as an object, but don't include any data
                    return {
                        enabled: true,
                        default_value: false,
                    };
                case 'all':
                    // All properties should be shown
                    return {
                        enabled: true,
                        default_value: true,
                    };
            }
            // console.log("unrecognised: ", raw_param)
            properties = raw_param.split(',');
        }

        for (const property of properties) {
            obj[property] = !default_value;
        }

        return {
            ...obj,
            enabled: true,
            default_value,
        };
    }

    _data_for(locale: LocaleCode) {
        return this.locale_specific_props[locale] ?? this.default_props;
    }

    show_at_all(locale: LocaleCode): boolean {
        return this._data_for(locale).enabled ?? true;
    }

    prop(locale: LocaleCode, property: string): boolean {
        if (!this.show_at_all(locale)) {
            return false;
        }
        // it's duplicate data getting (show_at_all also calls _data_for),
        // but it's not that important to optimise
        const data = this._data_for(locale);
        return data[property] ?? data.default_value ?? true;
    }

    propv<T>(
        locale: LocaleCode,
        property: string,
        value: () => T,
    ): T | undefined {
        if (this.prop(locale, property)) {
            return value();
        } else {
            return undefined;
        }
    }
}

export const fetchProfiles = async (
    db: Database,
    locale: LocaleCode,
    username: string,
    self: boolean,
    optsArg: ProfileOptions | undefined = undefined,
): Promise<Record<string, Partial<Profile>>> => {
    const opts = optsArg ?? new ProfileOptions({});
    const user = await db.get<Pick<UserRow, 'id'>>(SQL`
        SELECT id FROM users WHERE usernameNorm = ${normaliseProfile(username)}
    `);
    if (!user) {
        return {};
    }

    const profiles = await db.all<ProfileRow>(SQL`
        SELECT profiles.*
        FROM profiles
        WHERE userId = ${user.id}
        ORDER BY profiles.locale
    `);

    const linkAuthenticators = await db.all<
        Pick<AuthenticatorRow, 'type' | 'payload'>
    >(
        SQL`
        SELECT a.type, a.payload
        FROM authenticators a
        WHERE a.userId = ${user.id}
        AND a.type IN (`.append(
                providersWithLinks.map((k) => `'${k}'`).join(','),
            ).append(SQL`)
        AND (a.validUntil IS NULL OR a.validUntil > ${now()})
    `),
    );

    const p: Record<string, Partial<Profile>> = {};
    for (const profile of profiles) {
        if (!opts.show_at_all(profile.locale)) {
            continue;
        }
        const propv = <T>(property: string, value: () => T): T | undefined => {
            return opts.propv(profile.locale, property, value);
        };

        type LinkData = Partial<{
            links: string[];
            linksMetadata: Record<string, LinkMetadata>;
            verifiedLinks: Record<string, string>;
        }>;
        const link_data: LinkData =
            (await propv('links', async () => {
                const links = (JSON.parse(profile.links) as string[]).filter(
                    (l) => !!normaliseUrl(l),
                );
                const linksMetadata: Record<string, LinkMetadata> = {};
                for (const link of await db.all<LinkRow>(
                    SQL`SELECT * FROM links WHERE url IN (`
                        .append(links.map((k) => `'${k.replace(/'/g, '\'\'')}'`).join(','))
                        .append(SQL`)`),
                )) {
                    linksMetadata[link.url!] = {
                        favicon: link.faviconCache || link.favicon,
                        relMe: JSON.parse(link.relMe!),
                        nodeinfo: JSON.parse(link.nodeinfo!),
                    };
                }
                const verifyLinksResult = verifyLinks(
                    links,
                    linkAuthenticators,
                    username,
                    linksMetadata,
                );
                return { links, linksMetadata, verifiedLinks: verifyLinksResult };
            })) ?? {};

        const profile_obj: Partial<Profile> = {
            id: propv('id', () => profile.id),
            opinions: propv('opinions', () => JSON.parse(profile.opinions)),
            names: propv('names', () => {
                return JSON.parse(profile.names).map((name: ValueOpinion) => {
                    return { pronunciation: null, voice: null, ...name };
                });
            }),
            pronouns: propv('pronouns', () => JSON.parse(profile.pronouns)),
            description: propv('description', () => profile.description),
            age: propv('age', () => calcAge(profile.birthday!)),
            links: link_data.links,
            linksMetadata: link_data.linksMetadata,
            verifiedLinks: link_data.verifiedLinks,
            flags: propv('flags', () => JSON.parse(profile.flags)),
            customFlags: propv('flags', () => JSON.parse(profile.customFlags)),
            words: propv('words', () => JSON.parse(profile.words)),
            birthday: propv('age', () => (self ? profile.birthday : undefined)),
            timezone: propv('timezone', () => profile.timezone ? JSON.parse(profile.timezone) : null),
            teamName: propv('team', () => profile.teamName),
            footerName: propv('team', () => profile.footerName),
            footerAreas: propv('team', () => profile.footerAreas ? profile.footerAreas.split(',') : []),
            credentials: propv('credentials', () => profile.credentials ? profile.credentials.split('|') : []),
            credentialsLevel: propv('credentials', () => profile.credentialsLevel),
            credentialsName: propv('credentials', () => profile.credentialsName),
            card: propv('card_image', () => profile.card),
            cardDark: propv('card_image', () => profile.cardDark),
            circle: await propv('circle', () => fetchCircles(db, locale, profile.id, user.id)),
            sensitive: propv('sensitive', () => JSON.parse(profile.sensitive)),
            markdown: propv('markdown', () => !!profile.markdown),
            events: propv('sensitive', () => JSON.parse(profile.events || '[]')),
            customEvents: propv('sensitive', () => {
                return JSON.parse(profile.customEvents || '[]').map(
                    (customEvent: Partial<CustomEvent>) => {
                        return { icon: 'user', ...customEvent };
                    },
                );
            }),
            visibility: profile.visibility,
            access: true,
            lastUpdate: propv('lastUpdate', () => profile.lastUpdate),
        };
        p[profile.locale] = profile_obj;
    }
    return p;
};

export const profilesSnapshot = async (
    db: Database,
    locale: LocaleCode,
    username: string,
    opts: ProfileOptions | undefined = undefined,
): Promise<string> => {
    return JSON.stringify(
        await fetchProfiles(db, locale, username, true, opts),
        null,
        4,
    );
};

export const susRegexes = fs
    .readFileSync(`${rootDir}/moderation/sus.txt`)
    .toString('utf-8')
    .split('\n')
    .filter((x) => !!x);

export function* isSuspicious(profile: SaveProfilePayload) {
    for (let s of [
        profile.description,
        JSON.stringify(profile.customFlags),
        JSON.stringify(profile.pronouns),
        JSON.stringify(profile.names),
        JSON.stringify(profile.words),
        JSON.stringify(profile.opinions),
        JSON.stringify(profile.circle),
    ]) {
        s = s.toLowerCase().replace(/\s+/g, ' ');
        for (const sus of susRegexes) {
            const m = s.match(new RegExp(sus, 'ig'));
            if (m) {
                yield `${m[0]} (${sus})`;
            }
        }
    }
}

export const mildSus = ['fag', 'faggot', 'tranny', 'phobic', 'kys'];

export const hasAutomatedReports = async (
    db: Database,
    id: string,
): Promise<boolean> => {
    return (
        (await db.get<{ c: number }>(SQL`
        SELECT COUNT(*) AS c FROM reports WHERE userId = ${id} AND isAutomatic = 1
    `))!.c > 0
    );
};

export const usernamesToIds = async (
    db: Database,
    usernames: string[],
): Promise<Record<string, string>> => {
    const users = await db.all<Pick<UserRow, 'id' | 'usernameNorm'>>(
        SQL`
        SELECT id, usernameNorm
        FROM users
        WHERE users.usernameNorm IN (`
            .append(
                usernames.map((k) => `'${normaliseProfileWithLink(k)}'`).join(','),
            )
            .append(SQL`)`),
    );

    const idMap: Record<string, string> = {};
    for (const username of usernames) {
        for (const { id, usernameNorm } of users) {
            if (normaliseProfileWithLink(username) === usernameNorm) {
                idMap[normaliseProfileWithLink(username)] = id;
            }
        }
    }

    return idMap;
};

export const selectBestLocale = (
    locale: LocaleCode,
    availableLocales: LocaleCode[],
): LocaleCode => {
    if (availableLocales.length === 1) {
        return availableLocales[0];
    }

    if (availableLocales.includes(locale)) {
        return locale;
    }

    return '_';
};

export const fetchCircles = async (
    db: Database,
    locale: LocaleCode,
    profileId: string,
    userId: string,
): Promise<RelatedPerson[]> => {
    type QueryResult = Pick<
        UserRow,
    'id' | 'username' | 'avatarSource' | 'email'
    >
    & Pick<ProfileRow, 'locale'>
    & Pick<UserConnectionRow, 'relationship'>;
    const connections = await db.all<QueryResult>(SQL`
        SELECT u.id, u.username, u.avatarSource, u.email, p.locale, c.relationship
        FROM user_connections c
            LEFT JOIN users u ON u.id = c.to_userId
            LEFT JOIN profiles p ON p.userId = u.id
        WHERE from_profileId = ${profileId}
            AND u.bannedReason IS NULL
        ORDER BY c.id
    `);

    const mentions = await findCircleMentions(db, userId);

    const circle: Record<
        string,
    Omit<RelatedPerson, 'locale'> & { locale: LocaleCode[] }
    > = {};

    for (const connection of connections) {
        if (!Object.hasOwn(circle, connection.username)) {
            circle[connection.username] = {
                username: connection.username,
                avatar: await avatar(db, connection),
                circleMutual: mentions[connection.username] !== undefined,
                locale: [],
                relationship: connection.relationship,
            };
        }
        circle[connection.username].locale.push(connection.locale);
    }

    return Object.values(circle).map((relatedPerson) => ({
        ...relatedPerson,
        locale: selectBestLocale(locale, relatedPerson.locale),
    }));
};

export const isUserBlocked = async (
    db: Database,
    user: User | undefined | null,
    otherUser: Partial<User>,
): Promise<boolean> => {
    if (!user || !otherUser || user.id === otherUser.id) {
        return false;
    }

    const row = await db.get<{ c: number }>(SQL`
        SELECT count(*) as c
        FROM block_connections
        WHERE (from_userId = ${user.id} AND to_userId = ${otherUser.id})
          OR (from_userId = ${otherUser.id} AND to_userId = ${user.id})
    `);

    return row!.c > 0;
};

export type ProfileRouteUserParam = Partial<Omit<User, 'bannedTerms'>> & {
    avatar?: string;
    bannedTerms?: string | string[];
};

export interface ProfileRouteReturn extends ProfileRouteUserParam {
    profiles: Record<string, Partial<Profile>>;
}

export const fetchProfilesRoute = async (
    req: {
        user?: User;
        username: string;
        isGranted: IsGrantedFn;
        query: ParsedQs;
        db: Database;
    },
    locale: LocaleCode,
    user: ProfileRouteUserParam,
): Promise<Partial<ProfileRouteReturn>> => {
    const isSelf = !!req.user && req.user.username === req.username;
    const isAdmin =
        req.isGranted(PermissionAreas.Users) ||
        req.isGranted(PermissionAreas.Community);
    const opts = new ProfileOptions(req.query, allLocales);
    const isBlocked = await isUserBlocked(req.db, req.user, user as User);

    if (
        (!user || isBlocked || user.bannedReason !== null) &&
        !isAdmin &&
        !isSelf
    ) {
        return { profiles: {} };
    }

    user.emailHash = await sha256(user.email!);
    user.avatar = await avatar(req.db, user as User);
    user.bannedTerms = user.bannedTerms
        ? (user.bannedTerms as string).split(',')
        : [];

    delete user.email;

    const profiles: Record<string, Partial<Profile>> = await fetchProfiles(
        req.db,
        locale,
        user.username!,
        isSelf,
        opts,
    );

    // Depreciating v1 profiles
    // if (req.query.version !== '2') {
    //     for (const [locale, profile] of Object.entries(profiles)) {
    //         profiles[locale] = downgradeToV1(profile as Partial<Profile>);
    //     }
    // }

    for (const [locale, profile] of Object.entries(profiles)) {
        profiles[locale] = applyProfileVisibilityRules(
            req.user!,
            profile as Partial<Profile>,
            true,
        );
    }

    return { ...user, profiles };
};

export const findCircleMentions = async (db: Database, userId: string) => {
    type QueryResult = Pick<UserRow, 'username'>
        & Pick<ProfileRow, 'locale'>
        & Pick<UserConnectionRow, 'relationship'>;
    const mentionsRaw = await db.all<QueryResult>(SQL`
        SELECT
            u.username, p.locale, c.relationship
        FROM user_connections c
            LEFT JOIN profiles p ON p.id = c.from_profileId
            LEFT JOIN users u ON u.id = p.userId
        WHERE c.to_userId = ${userId}
    `);

    const mentionsGrouped: Record<string, Record<string, string>> = {};
    for (const { username, locale, relationship } of mentionsRaw) {
        if (!Object.hasOwn(mentionsGrouped, username)) {
            mentionsGrouped[username] = {};
        }

        mentionsGrouped[username][locale] = relationship;
    }

    return mentionsGrouped;
};

export const cleanupBirthday = (
    config: Config,
    bd: string | null,
): string | null => {
    if (!bd) {
        return null;
    }
    const match = bd.match(/^(\d\d\d\d)-(\d\d)-(\d\d)$/);
    if (!match) {
        return null;
    }

    const date = new Date(
        parseInt(match[1]),
        parseInt(match[2]) - 1,
        parseInt(match[3]),
    );
    if (date < birthdateRange(config).min || date > birthdateRange(config).max) {
        return null;
    }

    return formatDate(date);
};

export const cleanupOpinions = (opinions: OpinionFormValue[]) => {
    const cleanOpinions: Record<string, Opinion & { description: string }> = {};
    for (const opinion of opinions) {
        if (!opinion.icon || !opinion.description) {
            continue;
        }
        cleanOpinions[opinion.icon] = {
            icon: opinion.icon,
            description: opinion.description.substring(0, 36),
            colour:
        opinion.colour && colours.includes(opinion.colour)
            ? opinion.colour
            : undefined,
            style:
        opinion.style && styles.includes(opinion.style)
            ? opinion.style
            : undefined,
        };
    }
    return cleanOpinions;
};

export type SaveProfile = Omit<
    Profile,
    | 'linksMetadata'
    | 'verifiedLinks'
    | 'footerAreas'
    | 'credentials'
    | 'card'
    | 'cardDark'
    | 'circle'
    | 'markdown'
    | 'events'
    | 'customEvents'
    | 'lastUpdate'
    | 'id'
    | 'access'
>
& Partial<Pick<Profile, 'markdown' | 'events' | 'customEvents'>>
& Pick<ProfileRow, 'footerAreas' | 'credentials'>;

export interface SaveProfileRequest {
    user: User;
    db: Database;
    isGranted: IsGrantedFn;
}

export const saveProfile = async (
    { user, db, isGranted }: SaveProfileRequest,
    locale: string,
    {
        opinions,
        names,
        pronouns,
        description,
        birthday,
        timezone,
        links,
        flags,
        customFlags,
        words,
        sensitive,
        teamName,
        footerName,
        footerAreas,
        credentials,
        credentialsLevel,
        credentialsName,
        visibility,
        markdown = false,
        events = [],
        customEvents = [],
    }: SaveProfile,
) => {
    // TODO just make it a transaction...
    const ids = (
        await db.all<ProfileRow>(SQL`
        SELECT * FROM profiles WHERE userId = ${user!.id} AND locale = ${locale}
    `)
    ).map((row) => row.id);
    let profileId;
    if (ids.length) {
        profileId = ids[0];
        await db.get(SQL`UPDATE profiles
            SET
                opinions = ${JSON.stringify(opinions)},
                names = ${JSON.stringify(names)},
                pronouns = ${JSON.stringify(pronouns)},
                description = ${description},
                birthday = ${birthday},
                timezone = ${JSON.stringify(timezone)},
                links = ${JSON.stringify(links)},
                flags = ${JSON.stringify(flags)},
                customFlags = ${JSON.stringify(customFlags)},
                words = ${JSON.stringify(words)},
                sensitive = ${JSON.stringify(sensitive)},
                markdown = ${markdown ? 1 : 0},
                events = ${JSON.stringify(events)},
                customEvents = ${JSON.stringify(customEvents)},
                teamName = ${isGranted() ? teamName || null : null},
                footerName = ${isGranted() ? footerName || null : null},
                footerAreas = ${isGranted() ? footerAreas || null : null},
                credentials = ${isGranted() ? credentials || null : null},
                credentialsLevel = ${isGranted() ? credentialsLevel || null : null},
                credentialsName = ${isGranted() ? credentialsName || null : null},
                visibility = ${visibility},
                card = NULL,
                cardDark = NULL,
                lastUpdate = ${ulid()}
            WHERE id = ${profileId}
        `);
    } else {
        profileId = ulid();
        await db.get(SQL`
            INSERT INTO profiles (
                id, userId, locale, opinions, names, pronouns, description,
                birthday, timezone, links, flags, customFlags, words,
                sensitive, markdown, events, customEvents, active, teamName,
                footerName, footerAreas, visibility, lastUpdate
            ) VALUES (${profileId}, ${user!.id}, ${locale},
                    ${JSON.stringify(opinions)},
                    ${JSON.stringify(names)},
                    ${JSON.stringify(pronouns)},
                    ${description},
                    ${birthday},
                    ${JSON.stringify(timezone)},
                    ${JSON.stringify(links)},
                    ${JSON.stringify(flags)},
                    ${JSON.stringify(customFlags)},
                    ${JSON.stringify(words)},
                    ${JSON.stringify(sensitive)},
                    ${markdown ? 1 : 0},
                    ${JSON.stringify(events)},
                    ${JSON.stringify(customEvents)},
                    1,
                    ${isGranted() ? teamName || null : null},
                    ${isGranted() ? footerName || null : null},
                    ${isGranted() ? footerAreas || null : null},
                    ${visibility},
                    ${ulid()}
        )`);
    }

    return profileId;
};

export interface ProfileExportData {
    version: 1;
    profiles: Record<string, ProfileExportProfile>;
    images: Record<string, { flag: string }>;
}

export type ProfileExportProfile = Omit<
    Profile,
    | 'linksMetadata'
    | 'verifiedLinks'
    | 'footerAreas'
    | 'credentials'
    | 'card'
    | 'cardDark'
    | 'circle'
    | 'lastUpdate'
    | 'id'
    | 'access'
>
& Pick<ProfileRow, 'footerAreas' | 'credentials'>;
