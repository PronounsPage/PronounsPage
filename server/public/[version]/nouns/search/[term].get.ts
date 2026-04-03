import { getLocale, loadConfig } from '#server/data.ts';
import { getNounEntries } from '#server/nouns.ts';
import type { NounWord } from '#shared/nouns.ts';

export default defineEventHandler(async (event) => {
    // Note: no need to version this :)
    const locale = getLocale(event);
    const config = await loadConfig(locale);
    checkIsConfigEnabled(config, 'nouns');

    const db = useDatabase(event);

    const term = getRouterParam(event, 'term')!;
    return (await getNounEntries(
        db,
        (..._: Parameters<IsGrantedFn>) => false, // Always return false as this is a PUBLIC route
        locale,
    ))
        .filter((nounRaw) => {
            return Object.entries(nounRaw.words)
                .flatMap(([_, wordsOfNumerus]) => Object.values(wordsOfNumerus))
                .flatMap((words) => words)
                .map((word): NounWord => ({ stems: { default: typeof word === 'string' ? word : word.spelling } }))
                .some((word) => word.stems.default.includes(term));
        });
});
