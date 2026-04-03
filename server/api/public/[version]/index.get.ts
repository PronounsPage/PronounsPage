export default defineEventHandler((event) => {
    const v = getRouterParam(event, 'version')! as APIVersions;

    return {
        v,
        support: apiSupport[v] || APISupport.Unknown,
    };
});
