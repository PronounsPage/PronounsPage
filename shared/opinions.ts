import type { Profile } from '#shared/profile.ts';
import type { Translator } from '#shared/translations/translator.ts';

export interface Opinion {
    value?: number;
    icon: string;
    description?: string;
    emoji?: string;
    colour?: string;
    style?: string;
}

export type OpinionWithDescription = Opinion & Required<Pick<Opinion, 'description'>>;

const opinions: Record<string, Opinion> = {
    yes: { value: 3, icon: 's:heart', emoji: '❤️', colour: 'pink', style: 'bold' },
    jokingly: { value: 1, icon: 'grin-tongue', emoji: '😜', colour: 'orange' },
    close: { value: 1, icon: 'user-friends', emoji: '🫂', colour: 'red' },
    meh: { value: 0, icon: 'thumbs-up', emoji: '👍' },
    no: { value: -3, icon: 'thumbs-down', emoji: '👎', colour: 'grey', style: 'small' },
};
export default opinions;

export const addDescriptionToDefaultOpinion = (opinionKey: string, translator: Translator): OpinionWithDescription | undefined => {
    if (Object.hasOwn(opinions, opinionKey)) {
        return {
            ...opinions[opinionKey],
            description: translator.translate(`profile.opinion.${opinionKey}`),
        };
    }
};

export const resolveOpinion = (
    opinionKey: string,
    customOpinions: Profile['opinions'] | undefined,
    translator: Translator,
): OpinionWithDescription | undefined => {
    const defaultOpinion = addDescriptionToDefaultOpinion(opinionKey, translator);
    if (defaultOpinion) {
        return defaultOpinion;
    }
    return customOpinions?.[opinionKey];
};
