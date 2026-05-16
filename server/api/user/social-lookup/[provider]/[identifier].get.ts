export default defineEventHandler(async (event) => {
    const provider = getRouterParam(event, 'provider')!;
    const identifier = getRouterParam(event, 'identifier')!.trim();

    return await event.$fetch(`/api/public/v2/user/social-lookup/${provider}/${identifier}`);
});
