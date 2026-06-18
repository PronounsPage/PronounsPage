export default defineEventHandler((event) => {
    return event.$fetch(`/api/public/v2/locales`);
});
