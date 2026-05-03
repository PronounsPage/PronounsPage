import type { LocaleCode } from '~~/locale/locales.ts';

export default defineEventHandler(async (event) => {
    // This is going to be used to try and collect stuff for the queer calendar
    // Anything that doesn't start with a `queer-calendar-` prefix is going to be ignored,
    // so we don't have to worry about it being hit by bots or something. Return 404 for them

    const slug = getRouterParam(event, 'slug')!;
    if (!slug.startsWith('queer-calendar-')) {
        throw notFound();
    }

    // fix uri-encoded `@` symbol, remove prefix, and file extension
    const reducedSlug = decodeURIComponent(slug.replace(/(queer-calendar-)|(\.ics)/gmi, ''));
    const parts = reducedSlug.split('-');

    const locale = parts[0] as LocaleCode;

    switch (parts.length) {
        // Option 1: :locale-@:username (Username Version)
        // Option 2: :locale-:year (Year Version)
        case 2: {
            return /@/g.test(reducedSlug)
                ? await event.$fetch(`/api/public/v3/user/calendar/${parts[1].replace('@', '')}?locale=${locale}`)
                // Year version
                : await event.$fetch(`/api/public/v3/calendar/queer/${parts[1]}?locale=${locale}`);
        }

        // :locale
        case 1: {
            return event.$fetch(`/api/public/v3/calendar/queer?locale=${locale}`);
        }

        default: {
            // Due to how UUIDs are formatted, they get split up meaning we have to catch it in here
            // :locale-:year-:uuid
            if (parts.length > 3) {
                return await event.$fetch(`/api/public/v3/calendar/queer/${parts[1]}/${parts.slice(2).join('-')}?locale=${locale}`);
            }

            throw createError({
                status: 400,
                statusText: 'Malformed request',
            });
        }
    }
});
