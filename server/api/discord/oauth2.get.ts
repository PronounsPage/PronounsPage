import SQL from 'sql-template-strings';

const create404Error = () => createError({
    status: 404,
    statusText: 'Not Found',
    data: [
        'We are unable to locate your account using the information provided to us by Discord.',
        'Please insure you have COMPLETELY followed all of the steps shown in the verification channel.',
        'If you are still having an issue after confirming the above,',
        'please contact the Modmail bot for further assistance.',
    ].join(' '),
});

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

    const initDBUser = await db.get<{ username: string }>(
        SQL`
        SELECT users.username FROM social_lookup
        LEFT JOIN users on social_lookup.userId = users.id
        WHERE social_lookup.provider = 'discord' AND social_lookup.identifier = ${data.id};`,
    );

    if (!initDBUser) {
        throw create404Error();
    }

    const state = {
        isuser: true,
        isteam: false,
    };

    const user = await db.get<{ id: string; roles: string[] }>(
        SQL`SELECT id, roles FROM users WHERE username=${initDBUser.username}`,
    );

    if (!user) {
        throw create404Error();
    }

    if (user.roles.length > 0) {
        state.isteam = true;
    }

    // TODO: For some reason, users who are not members of the collective as getting marked as though they are,
    // so this needs to be fixed

    // const translationCountByContributor = await db.get<{ c: number }>(SQL`
    //         SELECT count(*) AS c FROM translations
    //             WHERE status >= ${TranslationStatus.Approved} AND author_id=${user.id}
    //             LIMIT 1
    //     `);

    // if (translationCountByContributor && translationCountByContributor.c > 0) {
    //     state.isteam = true;
    // }

    // const profiles = await db.all<{ teamName: string; footerName: string }>(
    //     SQL`SELECT teamName, footerName FROM profiles WHERE userId=${user.id}`,
    // );

    // if (profiles.some((profile) => !!(profile.teamName || profile.footerName))) {
    //     state.isteam = true;
    // }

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
                platform_username: initDBUser.username,
                metadata: state,
            }),
        },
    );

    return '200 OK';
});
