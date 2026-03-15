import SQL from 'sql-template-strings';

import type { UserRow } from '#server/express/user.ts';

interface UserData extends Pick<UserRow, 'id' | 'roles' | 'username'> {
    translationCount: number;
    profiles: {
        teamName: string;
        footerName: string;
    }[];
}

export default defineEventHandler(async (event) => {
    const discordConfig = getDiscordConfig(event);
    const db = useDatabase(event);
    const { code } = getQuery(event);

    const buildDiscordRequest = <Type extends string>(
        grantType: Type,
        miscConfig: Record<string, string>,
    ): Record<string, string> => ({
        client_id: discordConfig.clientId,
        client_secret: discordConfig.clientSecret,
        grant_type: grantType,
        ...miscConfig,
    });

    if (!code || typeof code !== 'string') {
        throw createError({
            status: 400,
            statusText: 'Bad Request',
            data: 'Missing or invalid state',
        });
    }

    const token = await fetch(`${discordConfig.base}/oauth2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(
            buildDiscordRequest('authorization_code', {
                code,
                redirect_uri: discordConfig.redirectUri,
            }),
        ),
    }).then((res) => res.json());

    const data = await fetch(`${discordConfig.base}/users/@me`, {
        headers: { Authorization: `Bearer ${token.access_token}` },
    }).then((res) => res.json());

    const dbUser = await db.get<UserData>(
        SQL`SELECT users.id, users.roles, users.username,
        (
            SELECT count(*) FROM translations
            WHERE status >= 1 AND author_id = users.id
            LIMIT 1
        ) AS translationCount,
        (
            SELECT teamName, footerName FROM profiles
            WHERE userId = users.id
        ) AS profiles
        FROM social_lookup
        LEFT JOIN users on social_lookup.userId = users.id
        WHERE social_lookup.provider = 'discord' AND social_lookup.identifier = ${data.uid};`,
    );

    if (!dbUser) {
        throw createError({
            status: 404,
            statusText: 'Not Found',
            data: [
                'We are unable to locate your account using the information provided to us by Discord.',
                'Please insure you have COMPLETELY followed all of the steps shown in the verification channel.',
                'If you are still having an issue after confirming the above,',
                'please contact the Modmail bot for further assistance.',
            ].join(' '),
        });
    }

    const isTeam = (
        (dbUser.roles && dbUser.roles.length > 0) ||
        (dbUser.translationCount !== undefined && dbUser.translationCount > 0) ||
        dbUser.profiles.some(
            ({ teamName, footerName }) => [teamName, footerName].some(Boolean),
        )
    );

    await fetch(
        `${discordConfig.base}/users/@me/applications/${discordConfig.clientId}/role-connection`,
        {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token.access_token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                platform_name: 'Pronouns.Page',
                platform_username: dbUser.username,
                metadata: {
                    isteam: isTeam,
                    isuser: true,
                },
            }),
        },
    );

    return '200 OK';
});
