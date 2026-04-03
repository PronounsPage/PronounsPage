import { getLocale, loadConfig, loadPronouns, loadTranslator } from '#server/data.ts';
import { getPronounExamples, makePublicPronoun } from '#server/pronouns.ts';
import { buildPronoun } from '#shared/buildPronoun.ts';

export default defineEventHandler(async (event) => {
    // NOTE: No need to version this :)
    const locale = getLocale(event);
    const [config, translator, pronouns] = await Promise.all([
        loadConfig(locale),
        loadTranslator(locale),
        loadPronouns(locale),
    ]);
    checkIsConfigEnabled(config, 'pronouns');

    const pronoun = buildPronoun(pronouns, getRouterParam(event, 'pronoun') ?? null, config, translator);
    if (!pronoun) {
        throw notFound();
    }
    return makePublicPronoun(pronoun, await getPronounExamples(event));
});
