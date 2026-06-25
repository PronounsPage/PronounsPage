import type { V3Profile } from './profile';

import type { LocaleCode } from '~~/locale/locales.ts';

export interface User {
    id: string;
    username: string;
    email: string;
    emailHash?: string;
    emailObfuscated?: string;
    roles: string;
    avatarSource: string | null;
    bannedReason: string | null;
    usernameNorm: string;
    bannedTerms?: string | null;
    bannedBy: string | null;
    lastActive: number;
    banSnapshot: string | null;
    inactiveWarning: number | null;
    adminNotifications: number;
    loginAttempts: string | null;
    timesheets: string | null;
    socialLookup: number;
    payload?: string;
    mfa?: boolean;
    mfaRequired?: boolean;
    authenticated?: boolean;
    code?: null;
    codeKey?: string | null;
    subscriptionData?: string | null;
    activeSubscription?: number;
}

export interface ProfileUser extends Omit<User, 'bannedTerms' | 'email'> {
    email?: User['email'];
    avatar: string;
    bannedTerms: string[];
}

export type V3User = Partial<ProfileUser> & {
    profiles?: V3Profile[];
};

export interface Account {
    token: string;
    account: User;
}

export interface Admin {
    username: string;
    teamName: string;
    locale: LocaleCode;
    avatar: string;
    credentials: string[] | null;
    credentialsLevel: number | null;
    credentialsName: string | null;
}

export interface Authenticator {
    id: string;
    userId: string | null;
    type: string;
    payload: string | Record<string, string>;
    validUntil: number | null;
}
