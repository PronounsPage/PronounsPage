import { getLocale, loadConfig, loadPronounExamples, loadPronouns, loadTranslator } from '#server/data.ts';
import { makePublicPronoun } from '#server/pronouns.ts';
import type { PublicPronoun } from '#server/pronouns.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [config, translator, pronouns, examples] = await Promise.all([
        loadConfig(locale),
        loadTranslator(locale),
        loadPronouns(locale),
        loadPronounExamples(locale),
    ]);
    checkIsConfigEnabled(config, 'pronouns');

    const publicPronouns: Record<string, PublicPronoun> = {};
    for (const [name, pronoun] of Object.entries(pronouns)) {
        if (pronoun.hidden) {
            continue;
        }
        publicPronouns[name] = makePublicPronoun(pronoun, examples, translator);
    }

    return event.context.apiVersion === 'v3'
        // Create an array instead of an object for v3
        // Makes documentation substantially easier
        ? Object.values(publicPronouns)
        : publicPronouns;
});
