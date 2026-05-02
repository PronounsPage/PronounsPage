import { buildList } from '#shared/helpers.ts';
import type { Pronoun } from '#shared/pronouns/pronoun.ts';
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

    *split(filter: ((pronoun: Pronoun) => boolean) | null = null, includeOthers: boolean = true):
    Generator<[PronounGroup, Pronoun[]]> {
        let pronounsLeft = Object.keys(this.pronouns);
        // eslint-disable-next-line @typescript-eslint/no-this-alias
        const that = this;

        for (const g of this.groups) {
            yield [g, buildList(function* () {
                for (const t of g.pronouns) {
                    pronounsLeft = pronounsLeft.filter((i) => i !== t);
                    const pronoun = that.pronouns[t] || t;
                    if (!filter || filter(pronoun)) {
                        yield pronoun;
                    }
                }
            })];
        }

        if (!pronounsLeft.length || !includeOthers) {
            return;
        }

        if (this.config.pronouns.others !== undefined) {
            yield [
                new PronounGroup(this.config.pronouns.others, pronounsLeft),
                buildList(function* () {
                    for (const t of pronounsLeft) {
                        if (!filter || filter(that.pronouns[t])) {
                            yield that.pronouns[t];
                        }
                    }
                }),
            ];
        }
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

    find(pronoun: Pronoun | null): { group: PronounGroup; groupPronouns: Pronoun[] } | null {
        if (!pronoun) {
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
