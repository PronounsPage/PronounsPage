import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const username = getRouterParam(event, 'username') as string;

    const locale = getLocale(event);

    const user = await getUserByValue(event, { username });

    if (!user) {
        throw notFound();
    }

    return await fetchProfilesRoute(event, locale, user);
});
