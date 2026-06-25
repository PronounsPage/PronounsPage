import SQL from 'sql-template-strings';

import { defineCommand } from '#bin/commands/command.ts';
import { MainDatabase } from '#server/db.ts';
import copyImage from '#server/imageCopy.ts';
import { printMemoryUsage } from '#server/memory.ts';
import { newDate, random } from '#shared/helpers.ts';
import { LinkAnalyser } from '#shared/links.ts';
import type { LinkAnalyserResult } from '#shared/links.ts';

const timer = (ms: number) => new Promise((res) => setTimeout(res, ms));

type LinkAnalyseResultWithFaviconCache = LinkAnalyserResult & { faviconCache?: string | null };

export default defineCommand({
    command: 'analyse-links',
    describe: 'Fetches information on links in profiles in a loop',
    handler: async () => {
        const analyser = new LinkAnalyser();
        const db = new MainDatabase();
        while (true) {
            printMemoryUsage();
            const chunk = await db.all<Pick<LinkRow, 'url'>>(
                SQL`SELECT url
                    FROM links
                    WHERE (expiresAt IS NULL OR expiresAt <= ${newDate().getTime() / 1000})
                    ORDER BY RANDOM()
                    LIMIT 64`,
            );
            console.log(`Fetching ${chunk.length} links: (${chunk.map((l) => l.url).join(', ')})`);
            if (chunk.length === 0) {
                await timer(1000);
                continue;
            }
            const results = await Promise.all(
                chunk.map(({ url }) => Promise.race([
                    analyser.analyse(url).then(async (result): Promise<LinkAnalyseResultWithFaviconCache> => ({
                        ...result,
                        faviconCache: !('error' in result) && result.favicon ? await copyImage('favicon-cache', result.favicon!, 30) : null,
                    })),
                    new Promise<LinkAnalyseResultWithFaviconCache>((resolve) => setTimeout(() => resolve({ url, error: new Error('timeout') }), 12000)),
                ])),
            );
            for (const result of results) {
                // random TTL (0-30 days) in order to spread out the legacy load
                const expireAt = (newDate().getTime() / 1000) + Math.floor(30 * 24 * 60 * 60 * random());
                if ('error' in result) {
                    console.error(result);
                    await db.get(SQL`UPDATE links
                                     SET expiresAt = ${expireAt}
                                     WHERE url = ${result.url}`);
                } else {
                    await db.get(SQL`UPDATE links
                                     SET expiresAt    = ${expireAt},
                                         favicon      = ${result.favicon},
                                         faviconCache = ${result.faviconCache},
                                         relMe        = ${JSON.stringify(result.relMe)},
                                         nodeinfo     = ${JSON.stringify(result.nodeinfo)}
                                     WHERE url = ${result.url}`);
                }
            }
        }
    },
});
