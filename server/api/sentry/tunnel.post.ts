export default defineEventHandler(async (event) => {
    const envelope = await readRawBody(event) ?? '';

    const piece = envelope.slice(0, envelope.indexOf('\n'));
    const header = JSON.parse(piece);

    if (header.dsn !== process.env.NUXT_PUBLIC_SENTRY_DSN) {
        throw createError({
            status: 400,
            statusText: `Invalid Sentry DSN: ${header.dsn}`,
        });
    }

    const dsn = new URL(header.dsn);

    const url = `https://${dsn.hostname}/api/${dsn.pathname.substring(1)}/envelope/`;
    return await fetch(url, {
        method: 'POST',
        body: envelope,
        headers: {
            'Content-Type': 'application/x-sentry-envelope',
        },
    });
});
