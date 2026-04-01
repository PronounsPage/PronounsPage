import type { Profile } from '#shared/profile.ts';
import type { Translator } from '#shared/translations/translator.ts';

export const sentiments = [2, 1, 0, -1] as const;
export const colours = [undefined, 'pink', 'red', 'orange', 'brown', 'yellow', 'green', 'teal', 'blue', 'purple', 'grey'] as const;
export const styles = [undefined, 'bold-italics', 'bold', 'italics', 'small', 'spoiler'] as const;

export interface Opinion {
    /**
     * sentiment values give a machine-evaluatable preference order of opinions
     * +2 … -1: numeric values are explicit set for default opinions or by the user for custom ones
     * missing / undefined behaves like 0 (neutral), but was automatically migrated
     */
    sentiment?: typeof sentiments[number];
    icon: string;
    description?: string;
    emoji?: string;
    /**
     * text colour valid for both light and dark theme
     * missing / undefined means default text color (black or white respectively)
     */
    colour?: typeof colours[number];
    /**
     * text style; might be overridden by markdown formatting in individual items
     * missing / undefined means normal text
     */
    style?: typeof styles[number];
}

export type OpinionWithDescription = Opinion & Required<Pick<Opinion, 'description'>>;

const opinions: Record<string, Opinion> = {
    yes: { sentiment: 2, icon: 's:heart', emoji: '❤️', colour: 'pink', style: 'bold' },
    jokingly: { sentiment: 1, icon: 'grin-tongue', emoji: '😜', colour: 'orange' },
    close: { sentiment: 1, icon: 'user-friends', emoji: '🫂', colour: 'red' },
    meh: { sentiment: 0, icon: 'thumbs-up', emoji: '👍' },
    no: { sentiment: -1, icon: 'thumbs-down', emoji: '👎', colour: 'grey', style: 'small' },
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

export type KeyableSentiment = Exclude<Opinion['sentiment'], undefined> | '_';

export const normaliseSentiment = (sentiment: Opinion['sentiment']): KeyableSentiment => {
    return sentiment ?? '_';
};

export const sumSentiments = (pronounStat: Partial<Record<KeyableSentiment, number>>): number => {
    return [...sentiments, '_' as const].reduce<number>((sum, sentiment) => sum + (pronounStat[sentiment] ?? 0), 0);
};
