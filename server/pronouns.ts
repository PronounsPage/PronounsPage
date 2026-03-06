import type { H3Event } from 'h3';

import type { Pronoun } from '#shared/classes.ts';
import type { Example } from '#shared/language/examples.ts';
import { getLocale, loadPronounExamples } from '~~/server/data.ts';

export interface PublicPronoun extends Omit<Pronoun, 'config' | 'hidden' | 'name'> {
    examples: string[];
    name: string;
}

export const getPronounExamples = async (event: H3Event): Promise<Example[]> => {
    const examples = getQuery(event).examples as string[] | undefined;

    if (!examples || !examples.length) {
        return loadPronounExamples(getLocale(event));
    }

    // TODO
    return examples.map((example) => {
        const [singular, plural, isHonorific] = example.split('|');
        return { singular, plural, isHonorific: !!isHonorific };
    });
};

export const addExamples = (pronoun: Pronoun, examples: Example[]): string[] => {
    return examples.map((example) => example.toSpellingString(pronoun.toExampleValues()));
};

type IntermediatePronoun = Partial<Omit<Pronoun, 'name'>> & { examples?: string[]; name: string };

export const makePublicPronoun = (pronoun: Pronoun, examples: Example[]): PublicPronoun => {
    const publicPronoun = pronoun.clone() as unknown as IntermediatePronoun;
    publicPronoun.examples = addExamples(pronoun, examples);
    publicPronoun.name = pronoun.name();
    delete publicPronoun.config;
    delete publicPronoun.hidden;
    return publicPronoun as PublicPronoun;
};
