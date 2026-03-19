import SQL from 'sql-template-strings';

import { getLocale } from '#server/data';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineEventHandler(async (event) => {
    const { path: url, method } = event;
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    if (!url.startsWith('/user/') && method === 'GET') {
        return;
    }

    if (!user) {
        return;
    }

    const dbUser = await db.get<UserRow>(SQL`SELECT * FROM users WHERE id = ${user!.id}`);

    if (!dbUser) {
        deleteCookie(event, 'token');
        return;
    }

    const dbUserWithMfa = await addMfaInfo(db, dbUser);

    await db.get(
        SQL`UPDATE users SET lastActive = ${+new Date()} WHERE id = ${user!.id}`,
    );

    if (
        user!.username !== dbUserWithMfa.username ||
        user!.email !== dbUserWithMfa.email ||
        user!.roles !== dbUserWithMfa.roles ||
        user!.avatarSource !== dbUserWithMfa.avatarSource ||
        user!.bannedReason !== dbUserWithMfa.bannedReason ||
        user!.mfa !== dbUserWithMfa.mfa
    ) {
        setCookie(
            event,
            'token',
            await issueAuthentication(db, getLocale(event), dbUserWithMfa, false),
            longtimeCookieSetting,
        );
    }
    return;
});
