import type { User } from "./user";

export type MutualAidCategory = 'crowdfunding' | 'research' | 'bulletin';
export type MutualAidReactionCategory = 'known' | 'gave' | 'filled' | 'like' | 'suspicious';

export interface MutualAidFlyer {
    id: string;
    user: User,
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
