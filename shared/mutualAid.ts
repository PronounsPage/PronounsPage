import type { LocaleCode } from '~~/locale/locales.ts';

export type MutualAidCategory = 'crowdfunding' | 'research' | 'bulletin';
export type MutualAidReactionCategory = 'known' | 'gave' | 'filled' | 'like' | 'suspicious';

export interface MutualAidFlyerUser {
    id: string;
    username: string;
    avatar: string;
}

export interface MutualAidFlyer {
    id: string;
    locale: LocaleCode;
    user: MutualAidFlyerUser,
    category: MutualAidCategory;
    title: string;
    content: string;
    link: URL;
    expiresAt: Date;
    reactions: Partial<Record<MutualAidReactionCategory, number>>;
}

export interface MutualAidFlyerReaction {
    id: string;
    flyerId: string;
    userId: string;
    type: MutualAidReactionCategory;
    comment: string | null;
}
