import type { H3Event } from 'h3';
import { groupBy } from 'lodash-es';
import SQL from 'sql-template-strings';

import { buildChart } from '#server/buildStats.ts';
import { getLocale, loadConfig } from '#server/data.ts';

export type Dataset = Record<number | string, number>;

interface Count {
    c: number;
}

const normaliseCensusGraph = (graph: Record<string, number>): Record<string, number> => {
    const newGraph: Record<string, number> = {};
    Object.entries(graph).forEach(([date, count]) => {
        date = date.substring(5); // remove year
        // only accept February (other months might appear because of a timezone bug, dismiss them)
        if (date.startsWith('02')) {
            newGraph[date] = count;
        }
    });
    return newGraph;
};

export default defineEventHandler(async (event: H3Event) => {
    const db = useDatabase(event);
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Census)) {
        return {
            all: 0,
            nonbinary: 0,
            usable: 0,
            awaiting: 0,
            graphs: {},
        };
    }

    const config = await loadConfig(getLocale(event));

    // duplication reason: https://github.com/felixfbecker/node-sql-template-strings/issues/71

    return {
        all: (await db.get<Count>(SQL`
                SELECT COUNT(*) as c FROM census
                WHERE locale = ${config.locale}
                    AND edition = ${config.census.latestEdition}
            `))!.c,
        nonbinary: (await db.get<Count>(SQL`
                SELECT COUNT(*) as c FROM census
                WHERE locale = ${config.locale}
                    AND edition = ${config.census.latestEdition}
                    AND relevant = 1
            `))!.c,
        usable: (await db.get<Count>(SQL`
                SELECT COUNT(*) as c FROM census
                WHERE locale = ${config.locale}
                    AND edition = ${config.census.latestEdition}
                    AND relevant = 1
                    AND troll = 0
            `))!.c,
        awaiting: (await db.get<Count>(SQL`
                SELECT COUNT(*) as c FROM census
                WHERE locale = ${config.locale}
                    AND edition = ${config.census.latestEdition}
                    AND troll IS NULL
            `))!.c,
        graphs: Object.fromEntries(Object.entries(groupBy(
            await db.all<Pick<CensusRow, 'edition' | 'id'>>(SQL`
                            SELECT edition, id
                            FROM census
                            WHERE locale = ${config.locale}
                                    AND relevant = 1
                                    AND troll = 0
                        `),
            (r) => r.edition,
        )).map(([edition, rows]) => {
            return [edition, normaliseCensusGraph(buildChart(rows, false))];
        })) as unknown as Dataset | Dataset[], // Need to cast due to how Nitro sends it back
    };
});
