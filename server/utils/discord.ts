import type { H3Event } from 'h3';

export const getDiscordConfig = (event: H3Event) => {
    const { discord, public: { discord: publicDiscord } } = useRuntimeConfig(event);

    return {
        token: discord.token,
        clientId: publicDiscord.clientId,
        clientSecret: discord.clientSecret,
        redirectUri: publicDiscord.redirectUri,
    };
};

export const BASE_DISCORD_URI = 'https://discord.com/api/v10';
