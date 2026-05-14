import { computed } from 'vue';

import useConfig from './useConfig.ts';

import { resolveOpinion } from '#shared/opinions.ts';
import type { OpinionWithDescription } from '#shared/opinions.ts';
import type { Profile } from '#shared/profile.ts';
import { buildPronoun, buildPronounUsage, normalisePronounPath } from '#shared/pronouns/buildPronoun.ts';
import type { PronounUsage, PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import type { PronounLibrary } from '#shared/pronouns/pronounLibrary.ts';
import type { Translator } from '#shared/translations/translator.ts';
import { getUrlForLocale } from '~/src/domain.ts';

export interface PronounOpinion extends PronounUsage {
    path: string;
    opinion: OpinionWithDescription;
}

export default (
    pronounLibrary: PronounLibrary,
    profile: Ref<Partial<Pick<Profile, 'pronouns' | 'opinions'> | null>>,
    translator: Translator,
) => {
    const config = useConfig();
    const baseUrl = getUrlForLocale(config.locale);
    const pronouns = pronounLibrary.pronouns;
    const pronounOpinions = computed((): PronounOpinion[] => {
        if (!profile.value) {
            return [];
        }
        return (profile.value.pronouns ?? [])
            .map(({ value: pronoun, opinion: opinionKey }): PronounOpinion | undefined => {
                const path = normalisePronounPath(pronoun, baseUrl);
                const usage = buildPronounUsage(pronounLibrary, path, config, translator);
                const opinion = resolveOpinion(opinionKey, profile.value?.opinions, translator);
                if (usage && opinion) {
                    return {
                        ...usage,
                        path,
                        opinion,
                    };
                }
            })
            .filter((usage) => usage !== undefined);
    });
    const mainPronoun = computed((): PronounOrInterchangeablePronoun | null => {
        if (!config.profile.editorEnabled || !config.profile.flags?.defaultPronoun) {
            return null;
        }
        let mainPronoun = buildPronoun(pronouns, config.profile.flags?.defaultPronoun, config, translator);
        let mainSentiment = -1;
        for (const { pronoun, opinion } of pronounOpinions.value) {
            if (!pronoun) {
                continue;
            }
            const opinionSentiment = opinion.sentiment ?? 0;
            if (opinionSentiment > mainSentiment) {
                mainPronoun = pronoun;
                mainSentiment = opinionSentiment;
            }
        }

        return mainPronoun;
    });
    return {
        pronounOpinions,
        mainPronoun,
    };
};
