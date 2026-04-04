import { getPostReactions } from '#server/blog.ts';
import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const config = await loadConfig(getLocale(event));
    if (!config.links.enabled || !config.links.blog) {
        throw notFound();
    }

    const db = useDatabase(event);
    const { user } = await useAuthentication(event);
    const slug = getRouterParam(event, 'slug', { decode: true })!;
    return await getPostReactions(db, getLocale(event), slug, user?.id);
});
