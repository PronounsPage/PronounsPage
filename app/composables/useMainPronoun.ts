import { computed } from 'vue';

import useConfig from './useConfig.ts';

import { buildPronoun, buildPronounUsage } from '#shared/buildPronoun.ts';
import type { Pronoun, PronounLibrary, PronounUsage } from '#shared/classes.ts';
import { resolveOpinion } from '#shared/opinions.ts';
import type { OpinionWithDescription } from '#shared/opinions.ts';
import type { Profile } from '#shared/profile.ts';
import type { Translator } from '#shared/translations/translator.ts';
import { getUrlForLocale } from '~/src/domain.ts';

export interface PronounOpinion extends PronounUsage {
    link: string;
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
                let link = pronoun
                    .trim()
                    .replace(new RegExp(`^${baseUrl}`), '')
                    .replace(new RegExp(`^${baseUrl.replace(/^https?:\/\//, '')}`), '')
                    .replace(new RegExp('^/'), '');

                try {
                    link = decodeURIComponent(link);
                } catch {
                    return;
                }

                const usage = buildPronounUsage(pronounLibrary, link, config, translator);
                const opinion = resolveOpinion(opinionKey, profile.value?.opinions, translator);
                if (usage && opinion) {
                    return {
                        ...usage,
                        link,
                        opinion,
                    };
                }
            })
            .filter((usage) => usage !== undefined);
    });
    const mainPronoun = computed((): Pronoun | null => {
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
