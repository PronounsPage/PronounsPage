import { getPostReactions } from '#server/blog.ts';
import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const config = await loadConfig(getLocale(event));
    if (!config.blog?.enabled) {
        throw notFound();
    }

    const db = useDatabase(event);
    const { user } = await useAuthentication(event);
    const slug = getRouterParam(event, 'slug')!;
    return await getPostReactions(db, getLocale(event), slug, user?.id);
});
