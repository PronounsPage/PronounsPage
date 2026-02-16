import { buildPronoun } from '#shared/buildPronoun.ts';
import { getLocale, loadConfig, loadPronouns, loadTranslator } from '~~/server/data.ts';
import { getPronounExamples, makePublicPronoun } from '~~/server/pronouns.ts';

export default defineEventHandler(async (event) => {
    // TODO: tag as public
    const locale = getLocale(event);
    const [config, translator, pronouns] = await Promise.all([
        loadConfig(locale),
        loadTranslator(locale),
        loadPronouns(locale),
    ]);
    checkIsConfigEnabled(config, 'pronouns');

    const pronoun = buildPronoun(pronouns, getRouterParam(event, 'pronoun') ?? null, config, translator);
    if (!pronoun) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }
    return makePublicPronoun(pronoun, await getPronounExamples(event));
});
