import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const id = getRouterParam(event, 'id') as string;
    const locale = getLocale(event);

    const user = await getUserByValue(event, { id });

    if (!user) {
        throw notFound();
    }

    return await fetchProfilesRoute(event, locale, user);
});
