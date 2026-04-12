export default defineEventHandler((event) => {
    return getHeader(event, 'x-country');
});
