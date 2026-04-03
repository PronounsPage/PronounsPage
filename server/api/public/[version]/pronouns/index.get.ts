import { getLocale, loadConfig, loadPronouns } from '#server/data.ts';
import { getPronounExamples, makePublicPronoun } from '#server/pronouns.ts';
import type { PublicPronoun } from '#server/pronouns.ts';

export default defineEventHandler(async (event) => {
    const v = getRouterParam(event, 'version')! as APIVersions;
    const locale = getLocale(event);
    const [config, pronouns, examples] = await Promise.all([
        loadConfig(locale),
        loadPronouns(locale),
        getPronounExamples(event),
    ]);
    checkIsConfigEnabled(config, 'pronouns');

    const publicPronouns: Record<string, PublicPronoun> = {};
    for (const [name, pronoun] of Object.entries(pronouns)) {
        if (pronoun.hidden) {
            continue;
        }
        publicPronouns[name] = makePublicPronoun(pronoun, examples);
    }

    return v === 'v3'
        // Create an array instead of an object for v3
        // Makes documentation substantially easier
        ? Object.values(publicPronouns)
        : publicPronouns;
});
