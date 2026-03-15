export default defineEventHandler(async (event) => {
    const { clientId, redirectUri, base } = getDiscordConfig(event);

    const OAUTH_URL = Object.assign(new URL('/oauth2/authorize', base), {
        search: new URLSearchParams({
            client_id: clientId,
            redirect_uri: redirectUri,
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
