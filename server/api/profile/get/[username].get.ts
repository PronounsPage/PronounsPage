import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const username = Normalise.username(getRouterParam(event, 'username', { decode: true })!);

    const locale = getLocale(event);

    const user = await getUserByIdentifier(event, { username });

    if (!user) {
        throw notFound();
    }

    return await fetchProfilesRoute(event, locale, user);
});
