import type { H3Event } from 'h3';
import Papa from 'papaparse';
import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import { intersection, difference } from '#shared/sets.ts';
import type { Aggregate, Config } from '~~/locale/config.ts';

type Answer = Record<string, number | string>;

const calculateAggregate = (config: Aggregate, answer: Set<number | string>): boolean => {
    const expected = new Set(config.values);
    if (config.exclusive && difference(answer, expected).size > 0) {
        return false;
    }
    switch (config.operation) {
        case 'OR':
            return intersection(expected, answer).size > 0;
        case 'AND':
            return intersection(expected, answer).size === expected.size;
        default:
            throw new Error(`Operation "${config.operation} not supported"`);
    }
};

export default defineEventHandler(async (event: H3Event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const edition = getRouterParam(event, 'edition') as keyof Config['census']['editions'];

    if (!isGranted(PermissionAreas.Census)) {
        throw createError({
            statusCode: 401,
            data: 'Unauthorized',
        });
    }

    const config = await loadConfig(getLocale(event));

    if (!config.census?.enabled || !(edition in config.census.editions)) {
        throw createError({
            statusCode: 404,
            statusText: 'Unknown edition',
        });
    }

    const report: Answer[] = [];
    const answersAndWritins = await db.all<Pick<CensusRow, 'answers' | 'writins'>>(SQL`
            SELECT answers, writins FROM census
            WHERE locale = ${config.locale}
              AND edition = ${edition}
              AND suspicious = 0
              AND troll = 0
              AND relevant = 1
        `);
    for (const { answers: answersRaw, writins: writinsRaw } of answersAndWritins) {
        const answers = JSON.parse(answersRaw) as Record<string, string>;
        const writins = JSON.parse(writinsRaw);

        const answer: Answer = {};
        for (const [qKey, question] of Object.entries(config.census.editions[edition].questions)) {
            if (question.type === 'checkbox') {
                const answerForAggregate: Set<string> = new Set();
                for (const [option, _comment] of [...(question.optionsFirst || []), ...question.options, ...(question.optionsLast || [])]) {
                    const checked = (answers[qKey] || [] as string[]).includes(option);
                    answer[`${qKey}_${option}`] = checked ? 1 : '';
                    if (checked) {
                        answerForAggregate.add(option);
                    }
                }
                for (const [aggrKey, aggr] of Object.entries(question.aggregates || {})) {
                    answer[`${qKey}_aggr_${aggrKey}`] = calculateAggregate(aggr, answerForAggregate) ? 1 : '';
                }
            } else {
                answer[`${qKey}_`] = (answers[qKey] || '').toString().replace(/\n/g, ' | ');
                for (const [aggrKey, aggr] of Object.entries(question.aggregates || {})) {
                    answer[`${qKey}_aggr_${aggrKey}`] = calculateAggregate(aggr, new Set([answer[`${qKey}_`]])) ? 1 : '';
                }
            }
            if (question.writein) {
                answer[`${qKey}__writein`] = (writins[qKey] || '').replace(/\n/g, ' | ');
            }
        }

        report.push(answer);
    }

    return new Response(
        Papa.unparse(report),
        {
            headers: {
                'content-type': 'text/csv',
                'content-disposition': `attachment; filename="census-${config.locale}-${edition}.csv"`,
            },
        },
    );
});
