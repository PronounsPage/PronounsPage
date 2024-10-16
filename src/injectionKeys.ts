import type { InjectionKey } from 'vue';

export const addPronounInjectionKey = Symbol() as InjectionKey<(pronoun: string) => void>;
