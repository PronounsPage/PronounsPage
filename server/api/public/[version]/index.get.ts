export default defineEventHandler((event) => {
    return {
        v: event.context.apiVersion,
        support: apiSupport[event.context.apiVersion!],
    };
});
