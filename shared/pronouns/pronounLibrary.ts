import type { Pronoun, PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { MergedPronounGroup, PronounGroup } from '#shared/pronouns/pronounGroup.ts';
import type { Config } from '~~/locale/config.ts';

export class PronounLibrary {
    config: Config;
    groups: PronounGroup[];
    pronouns: Record<string, Pronoun>;
    canonicalNames: string[];

    constructor(config: Config, groups: PronounGroup[], pronouns: Record<string, Pronoun>) {
        this.config = config;
        this.groups = groups;
        this.pronouns = pronouns;
        this.canonicalNames = Object.keys(this.pronouns);
    }

    split(filter: ((pronoun: Pronoun) => boolean) | null = null, includeOthers: boolean = true):
    [PronounGroup, Pronoun[]][] {
        const retrievePronounsFromKeys = (pronounKeys: Pronoun['canonicalName'][]) => {
            return pronounKeys.map((pronounKey) => {
                const pronoun = this.pronouns[pronounKey] || pronounKey;
                if (!filter || filter(pronoun)) {
                    return pronoun;
                }
            })
                .filter((pronoun) => pronoun !== undefined);
        };

        const pronounGroups: [PronounGroup, Pronoun[]][] = [];

        let pronounKeysLeft = Object.keys(this.pronouns);

        for (const group of this.groups) {
            pronounKeysLeft = pronounKeysLeft.filter((key) => !group.pronouns.includes(key));
            pronounGroups.push([group, retrievePronounsFromKeys(group.pronouns)]);
        }

        if (this.config.pronouns.others !== undefined && pronounKeysLeft.length > 0 && includeOthers) {
            pronounGroups.push([
                new PronounGroup(this.config.pronouns.others, pronounKeysLeft),
                retrievePronounsFromKeys(pronounKeysLeft),
            ]);
        }

        return pronounGroups;
    }

    byKey(): Record<string, MergedPronounGroup> {
        const ret: Record<string, MergedPronounGroup> = {};
        for (const g of this.groups) {
            if (g.key === null) {
                continue;
            }
            if (ret[g.key] === undefined) {
                ret[g.key] = new MergedPronounGroup(g.key, []);
            }

            const p: Record<string, Pronoun> = {};
            for (const t of g.pronouns) {
                const pronoun = this.pronouns[t];
                if (!pronoun) {
                    continue;
                }
                p[pronoun.canonicalName] = pronoun;
            }

            ret[g.key].groups.push({ group: g, groupPronouns: p });
        }
        return ret;
    }

    find(pronoun: PronounOrInterchangeablePronoun | null): { group: PronounGroup; groupPronouns: Pronoun[] } | null {
        if (!pronoun || pronoun.kind === 'interchangeable') {
            return null;
        }

        for (const [group, groupPronouns] of this.split()) {
            for (const t of groupPronouns) {
                if (t.canonicalName === pronoun.canonicalName) {
                    return { group, groupPronouns };
                }
            }
        }
        return null;
    }

    isCanonical(pronoun: string): boolean {
        for (const p of pronoun.split('&')) {
            if (!this.canonicalNames.includes(p)) {
                return false;
            }
        }
        return true;
    }
}
