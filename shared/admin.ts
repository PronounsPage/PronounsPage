import type { User } from '#shared/user.ts';

export interface BanProposal {
    id: string;
    userId: User['id'];
    bannedBy: User['id'];
    bannedByUsername: User['username'];
    bannedTerms: string;
    bannedReason: string;
}

export interface ModMessage {
    id: string;
    message: string;
    adminUsername: User['username'];
}
