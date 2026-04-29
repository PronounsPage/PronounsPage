import type { User } from '#shared/user.ts';
import { parseV3Profile } from '#shared/profile.ts';

export default defineEventHandler(async (event) => {
    const username = Normalise.username(getRouterParam(event, 'username', { decode: true })!);
    const query = getQuery<Record<string, string>>(event) ?? {};

    const user = await getUserByIdentifier(event, { username });

    if (!user) {
        throw notFound();
    }

    const profile = await fetchProfilesRoute(event, user as User);

    const queryLocales = decodeURI(query.locale || '').split(',').map((l) => l.trim()).filter((l) => l.length > 0);

    if (queryLocales.length > 0) {
        profile.profiles = Object.fromEntries(
            Object
                .entries(profile.profiles || {})
                .filter(([locale]) => queryLocales.includes(locale)),
        );
    }

    switch (event.context.apiVersion) {
        case 'v2': return profile;
        case 'v3': return parseV3Profile(profile);
    }
});
