import type { CustomEvent } from './calendar/helpers.ts';
import type { Opinion } from './opinions.ts';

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
    credentialsName: number | null;
    card: string | null;
    cardDark: string | null;
    opinions: Record<string, Opinion>;
    circle: RelatedPerson[];
    sensitive: string[];
    markdown: boolean;
    events: string[];
    customEvents: CustomEvent[];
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
    pronunciation: string;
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
    locale: string;
    relationship: string;
    username: string;
}

export interface ProfileV1 extends Omit<Profile, 'names' | 'pronouns' | 'words' | 'customFlags'> {
    names: Record<string, number>;
    pronouns: Record<string, number>;
    words: Record<string, number>[];
    customFlags: Record<string, string>;
}

export interface SaveProfilePayload extends Omit<Profile, 'linksMetadata' | 'verifiedLinks' | 'opinions' |
    'card' | 'cardDark' | 'lastUpdate' | 'id'> {
    username: string;
    opinions: OpinionFormValue[];
    propagate: string[];
}

export interface OpinionFormValue {
    key: string;
    icon: string;
    description: string;
    colour: string;
    style: string;
}
