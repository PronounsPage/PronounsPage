import type { Example } from '#shared/language/examples.ts';
import type { Pronoun } from '#shared/pronouns/pronoun.ts';

export interface PublicPronoun extends Omit<Pronoun, 'config' | 'hidden' | 'name'> {
    examples: string[];
    name: string;
}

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
