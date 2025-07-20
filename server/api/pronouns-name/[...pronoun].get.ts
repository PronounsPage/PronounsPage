import { getLocale, loadConfig, loadPronounLibrary, loadTranslator } from '~~/server/data.ts';
import { buildPronounUsage } from '~~/shared/buildPronoun.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [config, translator, pronounLibrary] =
        await Promise.all([loadConfig(locale), loadTranslator(locale), loadPronounLibrary(locale)]);
    checkIsConfigEnabledOr404(config, 'pronouns');

    const path = getRouterParam(event, 'pronoun')!.split('/')
        .map((p) => decodeURIComponent(p))
        .join('/');
    const usage = buildPronounUsage(pronounLibrary, path, config, translator);
    if (usage === null) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }
    return usage.short.options.join(usage.short.glue);
});
