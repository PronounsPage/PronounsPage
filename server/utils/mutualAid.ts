import type { LocaleCode } from '~~/locale/locales.ts';

export interface AidFlyerRow {
    id: string;
    locale: LocaleCode;
    userId: string;
    category: string;
    title: string;
    content: string;
    link: string;
    expiresAt: number;
    approved: number;
    // joined from users
    username: string;
    email: string;
    avatarSource: string | null;
}

export interface AidFlyerReactionCountRow {
    flyerId: string;
    type: string;
    count: number;
}
