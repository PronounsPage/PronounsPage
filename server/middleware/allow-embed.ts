export default defineEventHandler((event) => {
    if (event.path.startsWith('/card/@')) {
        setResponseHeader(event, 'X-Frame-Options', '');
        event.node.res.removeHeader?.('X-Frame-Options');
    }
});
