import type { CustomEvent } from './calendar/helpers.ts';
import type { OpinionWithDescription } from './opinions.ts';
import type { User, V3User } from './user.ts';

import type { VoiceKey } from '#shared/pronunciation/voices.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export interface UserWithProfiles {
    id: string;
    username: string;
    email: string;
    avatarSource: string | null;
    bannedReason: string | null;
    bannedTerms: string | null;
    bannedBy: string | null;
    team: string;
    profiles: Record<string, Profile>;
    personally: string | null;
}

export type V3Profile = Omit<Partial<Profile>, 'opinions' | 'linksMetadata' | 'verifiedLinks'> & {
    locale: LocaleCode;
    opinions: OpinionWithDescription[];
    linksMetadata: (LinkMetadata & { url: string })[];
    verifiedLinks: Record<'url' | 'method', string>[];
};

export interface Profile {
    id: string;
    names: NameOpinion[];
    pronouns: ValueOpinion[];
    description: string;
    age?: number | null;
    /**
     * @format date
     */
    birthday: string | null;
    timezone: Timezone | null;
    links: string[];
    linksMetadata: Record<string, LinkMetadata>;
    verifiedLinks: Record<string, string>;
    flags: string[];
    customFlags: CustomFlag[];
    words: WordCategory[];
    teamName: string | null;
    footerName: string | null;
    footerAreas: string[];
    credentials: string[];
    credentialsLevel: number | null;
    credentialsName: string | null;
    card: string | null;
    cardDark: string | null;
    opinions: Record<string, OpinionWithDescription>;
    circle: RelatedPerson[];
    sensitive: string[];
    markdown: boolean;
    events: string[];
    customEvents: CustomEvent[];
    visibility: ProfileVisibility;
    access: boolean;
    /**
     * @format ulid
     */
    lastUpdate: string | null;
}

export interface ValueOpinion {
    value: string;
    opinion: string;
}

export interface NameOpinion extends ValueOpinion {
    pronunciation: string | null;
    voice: VoiceKey | null;
}

export interface Timezone {
    tz: string;
    area: boolean;
    loc: boolean;
}

export interface LinkMetadata {
    favicon: string | null;
    relMe: string[];
    nodeinfo: unknown | null;
}

export interface WordCategory {
    header: string | null;
    values: ValueOpinion[];
}

export interface CustomFlag {
    value: string;
    name: string;
    description: string | null;
    alt: string | null;
    link: string | null;
}

export interface RelatedPerson {
    avatar: string;
    circleMutual: boolean;
    locale: LocaleCode;
    relationship: string;
    username: string;
}

export interface ProfileV1 extends Omit<Profile, 'names' | 'pronouns' | 'words' | 'customFlags'> {
    names: Record<string, number>;
    pronouns: Record<string, number>;
    words: Record<string, number>[];
    customFlags: Record<string, string>;
}

export interface SaveProfilePayload extends Omit<Profile, 'linksMetadata' | 'verifiedLinks'
    | 'card' | 'cardDark' | 'lastUpdate' | 'id' | 'access'> {
    username: string;
    propagate: string[];
}

export enum ProfileVisibility {
    Public = 0,
    InternalBots = 1,
    Internal = 2,
}

const denyAccessToProfile = (profile: Partial<Profile>): Partial<Profile> => {
    return Object.fromEntries(Object.entries(profile).map(([key, value]) => {
        if (key === 'access') {
            return ['access', false];
        }
        if (['opinions', 'pronouns', 'visibility'].includes(key)) {
            return [key, value];
        }
        return [key, undefined];
    }));
};

export const applyProfileVisibilityRules = (visitor: User | null, profile: Partial<Profile>, allowBots: boolean): Partial<Profile> => {
    if (visitor) {
        return profile;
    }

    switch (profile.visibility) {
        case ProfileVisibility.Internal:
            return denyAccessToProfile(profile);
        case ProfileVisibility.InternalBots:
            return allowBots
                ? profile
                : denyAccessToProfile(profile);
        case ProfileVisibility.Public:
            return profile;
        default:
            throw new Error(`Unknown visibility value: ${profile.visibility}`);
    }
};

const confirmField = (obj: object, field: string): boolean => {
    return field in obj && !!(obj as Record<string, unknown>)[field];
};

export const parseV3Profile = (
    profile: Partial<
        Omit<UserWithProfiles, 'bannedReason' | 'bannedTerms' | 'bannedBy' | 'banSnapshot'>
    >,
): V3User => {
    const subProfiles: V3Profile[] = [];
    for (const [locale, originalProfile] of Object.entries(profile.profiles || {})) {
        const tempProfile = originalProfile as unknown as V3Profile;
        tempProfile.locale = locale as LocaleCode;

        // Ensure everything is an array
        if (confirmField(originalProfile, 'opinions')) {
            tempProfile.opinions = Object
                .values(originalProfile.opinions);
        }

        if (confirmField(originalProfile, 'linksMetadata')) {
            tempProfile.linksMetadata = Object
                .entries(originalProfile.linksMetadata)
                .map(([url, data]) => ({ ...data, url }));
        }

        if (confirmField(originalProfile, 'verifiedLinks')) {
            tempProfile.verifiedLinks = Object
                .entries(originalProfile.verifiedLinks)
                .map(([url, method]) => ({ url, method }));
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
