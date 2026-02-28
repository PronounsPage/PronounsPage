import SQL from 'sql-template-strings';
import { decodeTime } from 'ulid';

import type { UserRow } from '#server/express/user.ts';
import { isGrantedForUser } from '#shared/helpers.ts';
import type { PermissionAreas } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import type { LocaleStatsData, OverallStatsData } from '~~/server/buildStats.ts';
import type { Database } from '~~/server/db.ts';

export interface StatRow {
    id: string;
    locale: string;
    users: number;
    data: string;
}

export interface Stats {
    calculatedAt: number;
    overall: { users: number } & OverallStatsData;
    locales: Record<string, { users: number } & LocaleStatsData>;
}

export const fetchStats = async (db: Database): Promise<Stats | null> => {
    const maxId = (await db.get<{ maxId: StatRow['id'] | null }>('SELECT MAX(id) AS maxId FROM stats'))!.maxId;

    if (maxId === null) {
        return null;
    }

    let overall: ({ users: number } & OverallStatsData) | null = null;
    const locales: Record<string, { users: number } & LocaleStatsData> = {};

    for (const statsRow of await db.all<Pick<StatRow, 'locale' | 'users' | 'data'>>(SQL`
        SELECT locale, users, data FROM stats WHERE id = ${maxId}
    `)) {
        const stats = {
            users: statsRow.users,
            ...JSON.parse(statsRow.data),
        };
        if (statsRow.locale === '_') {
            overall = stats;
        } else {
            locales[statsRow.locale] = stats;
        }
    }

    return {
        calculatedAt: decodeTime(maxId) / 1000,
        overall: overall!,
        locales,
    };
};

type AdminUser = Pick<User, 'username' | 'email' | 'roles' | 'adminNotifications'>;
export const findAdmins = async (db: Database, locale: LocaleCode, area: PermissionAreas): Promise<AdminUser[]> => {
    const admins = await db.all<AdminUser>('SELECT username, email, roles, adminNotifications FROM users WHERE (roles != \'\' AND roles != \'*-external\')');
    return admins.filter((admin) => isGrantedForUser(admin, locale, area));
};

export const fetchBanProposals = async (db: Database, userId: string) => {
    return await db.all(SQL`
        SELECT p.*, a.username AS bannedByUsername
        FROM ban_proposals p
            LEFT JOIN users a ON p.bannedBy = a.id
        WHERE userId = ${userId}
    `);
};

interface UserMessageRow {
    id: string;
    userId: UserRow['id'];
    adminId: UserRow['id'];
    message: string;
}

export const fetchModMessages = async (db: Database, user: Pick<UserRow, 'id'>) => {
    return db.all<Pick<UserMessageRow, 'id' | 'message'> & { adminUsername: UserRow['username'] }>(SQL`
        SELECT m.id, a.username as adminUsername, m.message
        FROM user_messages m
            LEFT JOIN users a ON m.adminId = a.id
        WHERE m.userId = ${user.id}
    `);
};
