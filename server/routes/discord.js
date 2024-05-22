import { Router } from 'express';
import { handleErrorAsync } from '../../src/helpers.ts';
import SQL from 'sql-template-strings';

const store = new Map();
const BASE_DISCORD_URI = 'https://discord.com/api/v10';

class TokenSet {
    constructor(data) {
        this.access_token = data.access_token;
        this.refresh_token = data.refresh_token;
        this.expires_in = data.expires_in;
    }

    set(token, value) {
        this[token] = value;
        return this;
    }
}

const configs = new Map()
    .set('DiscordToken', process.env.DISCORD_TOKEN)
    .set('DiscordClientId', process.env.DISCORD_CLIENT_ID)
    .set('DiscordClientSecret', process.env.DISCORD_CLIENT_SECRET)
    .set('DiscordRedirectUri', process.env.DISCORD_REDIRECT_URI);

class Request {
    constructor(grantType, miscConfig) {
        this.client_id = configs.get('DiscordClientId');
        this.client_secret = configs.get('DiscordClientSecret');
        this.grant_type = grantType;
        Object.assign(this, miscConfig);
    }
}

const getOAuthUrl = () => {
    const url = new URL('/oauth2/authorize', BASE_DISCORD_URI);
    url.search = new URLSearchParams({
        client_id: configs.get('DiscordClientId'),
        redirect_uri: configs.get('DiscordRedirectUri'),
        response_type: 'code',
        scope: [
            'role_connections.write',
            'identify',
        ].join(''),
        prompt: 'consent',
    }).toString();
    return url.toString();
};

const getOAuthTokens = async (accessCode) => new TokenSet(
    await fetch(`${BASE_DISCORD_URI}/oauth2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(
            new Request('authorization_code', { code: accessCode, redirect_uri: configs.get('DiscordRedirectUri') }),
        ),
    }).then((res) => res.json()),
);

const getAccessToken = async (userId) => {
    if (Date.now() > store.get(`discord-${userId}`).expires_in) {
        store.set(
            `discord-${userId}`,
            new TokenSet(
                await fetch(`${BASE_DISCORD_URI}/oauth2/token`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(
                        new Request('refresh_token', { refresh_token: store.get(`discord-${userId}`).refresh_token }),
                    ),
                }).then((res) => res.json()),
            ).set('expires_at', Date.now() + store.get(`discord-${userId}`).expires_in * 1e3),
        );
    }
    return store.get(`discord-${userId}`).access_token;
};

const getUserData = async (token) => await fetch(`${BASE_DISCORD_URI}/users/@me`, {
    headers: { Authorization: `Bearer ${token.access_token}` },
}).then((res) => res.json());

const updateMetadata = async (req) => {
    const metaData = new Map()
        .set('isTeam', false);
    const user = await req.db.get(
        SQL`
        SELECT users.username FROM social_lookup LEFT JOIN users on social_lookup.userId = users.id
        WHERE social_lookup.provider = 'discord' AND social_lookup.identifier = ${req.uid};
        `,
    );
    if (!user) {
        return;
    }
    const userRoles = await req.db.get(
        SQL`
        SELECT users.roles != '' AS team FROM users
        WHERE users.usernameNorm = ${user.username.trim().toLowerCase()};
        `,
    );
    if (!userRoles) {
        return;
    }
    metaData.set('isTeam', userRoles.team === 1);
    await fetch(
        `${BASE_DISCORD_URI}/users/@me/applications/${configs.get('DiscordClientId')}/role-connection`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${await getAccessToken(req.uid)}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                platform_name: 'Pronouns.Page',
                metadata: Object.fromEntries(metaData.entries().map(([key, value]) => [key.toLowerCase(), value])),
            }),
        },
    );
};

const router = Router();

router.get('/discord/linked-role', async (req, res) => {
    res.redirect(getOAuthUrl());
});

router.get('/discord/oauth2', handleErrorAsync(async (req, res) => {
    const { code } = req.query;
    const
        token = await getOAuthTokens(code),
        userData = await getUserData(token);
    store.set(`discord-${userData.user.id}`, token.set('expires_at', Date.now() + token.expires_in * 1000));
    await updateMetadata(Object.assign(req, { uid: userData.user.id }));
    res.send('200 OK');
}));

export default router;
