import { loadParseEnrichMarkdown } from '~~/server/data.ts';
import { rootDir } from '~~/server/paths.ts';

export default defineEventHandler(async (event) => {
    const { path } = getQuery(event);

    if (typeof path !== 'string' ||
        !path.startsWith('~~/') ||
        !path.endsWith('.md') ||
        path.includes('..')
    ) {
        throw createError({ status: 400, statusText: 'Bad Request' });
    }

    const ast = await loadParseEnrichMarkdown(`${rootDir}/${path.slice(3)}`);
    if (!ast) {
        throw createError({ status: 404, statusText: 'Not Found' });
    }

    return ast;
});
