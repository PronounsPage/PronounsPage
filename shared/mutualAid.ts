import type { User } from '#shared/user.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

type MutualAidReactionDefinition = {
    icon: string;
    isNegative: boolean;
};

export const MUTUAL_AID_REACTIONS: Record<string, MutualAidReactionDefinition> = {
    known: {
        icon: 'user-friends',
        isNegative: false,
    },
    gave: {
        icon: 'gift',
        isNegative: false,
    },
    filled: {
        icon: 'pencil',
        isNegative: false,
    },
    like: {
        icon: 'thumbs-up',
        isNegative: false,
    },
    suspicious: {
        icon: 'flag',
        isNegative: true,
    },
};

export type MutualAidReactionCategory = keyof typeof MUTUAL_AID_REACTIONS;

type MutualAidCategoryDefinition = {
    icon: string;
    reactions: MutualAidReactionCategory[];
};

export const MUTUAL_AID_CATEGORIES: Record<string, MutualAidCategoryDefinition> = {
    crowdfunding: {
        icon: 'piggy-bank',
        reactions: ['known', 'gave', 'suspicious'],
    },
    research: {
        icon: 'poll-people',
        reactions: ['filled', 'suspicious'],
    },
    bulletin: {
        icon: 'thumbtack',
        reactions: ['like', 'suspicious'],
    },
};

export type MutualAidCategory = keyof typeof MUTUAL_AID_CATEGORIES;

export interface MutualAidFlyer {
    id: string;
    locale: LocaleCode;
    user: Pick<User, 'id' | 'username'> & { avatar: string };
    category: MutualAidCategory;
    title: string;
    content: string;
    link: URL;
    expiresAt: Date;
    approved: boolean;
    reactions: Partial<Record<MutualAidReactionCategory, number>>;
}

export interface MutualAidFlyerReaction {
    id: string;
    flyerId: string;
    userId: string;
    type: MutualAidReactionCategory;
    comment: string | null;
}
