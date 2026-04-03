export default defineEventHandler((event) => {
    const v = getVersion(event);

    return {
        v,
        support: apiSupport[v] || APISupport.Unknown,
    };
});
