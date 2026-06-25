import type { Pronoun } from '#shared/pronouns/pronoun.ts';

export class PronounGroup {
    name: string;
    pronouns: string[];
    description: string | null;
    key: string | null;
    hidden: boolean;

    constructor(
        name: string,
        pronouns: string[],
        description: string | null = null,
        key: string | null = null,
        hidden: boolean = false,
    ) {
        this.name = name;
        this.pronouns = pronouns;
        this.description = description;
        this.key = key;
        this.hidden = hidden;
    }
}

export class MergedPronounGroup {
    key: string;
    groups: { group: PronounGroup; groupPronouns: Record<string, Pronoun> }[];

    constructor(key: string, groups: { group: PronounGroup; groupPronouns: Record<string, Pronoun> }[]) {
        this.key = key;
        this.groups = groups;
    }
}
