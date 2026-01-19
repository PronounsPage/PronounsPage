export type MutualAidReactionCategory = 'known' | 'gave' | 'filled' | 'like' | 'suspicious';

export interface MutualAidNotice {
    id: string;
    title: string;
    content: string;
    link: URL;
    posted: Date;
    author: string;
    reactions: Partial<Record<MutualAidReactionCategory, number>>;
}
