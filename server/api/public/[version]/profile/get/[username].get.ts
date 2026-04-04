import { getLocale } from '#server/data.ts';
import type { User } from '#shared/user.ts';
import { parseV3Profile } from '#shared/profile.ts';

export default defineEventHandler(async (event) => {
    const v = getRouterParam(event, 'version')! as APIVersions;

    const username = Normalise.username(getRouterParam(event, 'username', { decode: true })!);
    const query = getQuery<Record<string, string | string[]>>(event) ?? {};
    const locale = getLocale(event);
    const user = await getUserByValue(event, { username });

    if (!user) {
        throw notFound();
    }

    const profile = await fetchProfilesRoute(event, locale, user as User);

    if (query.locale) {
        const queryLocales = Array.isArray(query.locale) ? query.locale : [query.locale];
        profile.profiles = Object.fromEntries(
            Object.entries(profile.profiles || {})
                .filter(([locale]) => queryLocales.includes(locale)),
        );
    }

    switch (v) {
        case 'v1':
            throw handleDeprecated(event);
        case 'v2':
            return profile;
        case 'v3':
            return parseV3Profile(profile);
    }
});
