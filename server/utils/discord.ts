import type { H3Event } from 'h3';

export const getDiscordConfig = (event: H3Event) => {
    const runtimeConfig = useRuntimeConfig(event);

    return {
        token: runtimeConfig.discord.token,
        clientSecret: runtimeConfig.discord.clientSecret,
        clientId: runtimeConfig.public.discord.clientId,
        redirectUri: runtimeConfig.public.discord.redirectUri,
        base: 'https://discord.com/api/v10',
    };
};
