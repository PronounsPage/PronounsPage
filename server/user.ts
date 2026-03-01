import SQL from 'sql-template-strings';

import type { UserRow } from '#server/express/user.ts';
import type { User } from '#shared/user.ts';
import type { Database } from '~~/server/db.ts';

export const isAllowedToPost = async (db: Database, user: User | null): Promise<boolean> => {
    if (!user) {
        return false;
    }
    const dbUser = await db.get<Pick<User, 'bannedReason'>>(SQL`SELECT bannedReason FROM users WHERE id = ${user.id}`);
    return !!dbUser && !dbUser.bannedReason;
};

export const normalise = (s: string): string => s.trim().toLowerCase();

export const fetchUserByUsername = async (db: Database, username: string) => {
    return await db.get<Pick<UserRow, 'id' | 'email'>>(
        SQL`SELECT id, email FROM users WHERE usernameNorm = ${normalise(username)}`,
    );
};
