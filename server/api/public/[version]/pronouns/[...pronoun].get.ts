import { getLocale, loadConfig, loadPronounExamples, loadPronouns, loadTranslator } from '#server/data.ts';
import { makePublicPronoun } from '#server/pronouns.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [config, translator, pronouns, examples] = await Promise.all([
        loadConfig(locale),
        loadTranslator(locale),
        loadPronouns(locale),
        loadPronounExamples(locale),
    ]);
    checkIsConfigEnabled(config, 'pronouns');

    const pronoun = buildPronoun(pronouns, getRouterParam(event, 'pronoun') ?? null, config, translator);
    if (!pronoun) {
        throw notFound();
    }
    return makePublicPronoun(pronoun, examples, translator);
});
