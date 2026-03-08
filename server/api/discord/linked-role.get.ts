export default defineEventHandler(async (event) => {
    const { discord, public: { discord: publicDiscord } } = useRuntimeConfig();

    const configs = {
        discordToken: discord.token,
        discordClientId: publicDiscord.clientId,
        discordClientSecret: discord.clientSecret,
        discordRedirectUri: publicDiscord.redirectUri,
    };

    const OAUTH_URL = Object.assign(new URL('/oauth2/authorize', BASE_DISCORD_URI), {
        search: new URLSearchParams({
            client_id: configs.discordClientId,
            redirect_uri: configs.discordRedirectUri,
            response_type: 'code',
            scope: [
                'role_connections.write',
                'identify',
                'email',
            ].join(' '),
            prompt: 'consent',
        }).toString(),
    }).toString();

    return sendRedirect(event, OAUTH_URL);
});
