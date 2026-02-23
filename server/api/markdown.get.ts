import { loadParseEnrichMarkdown } from '#shared/mdc';
import { rootDir } from '~~/server/paths.ts';

export default defineEventHandler(async (event) => {
    const { path } = getQuery(event) as { path: string };

    // Security: must be a project-relative markdown path, no traversal
    if (
        typeof path !== 'string' ||
        !path.startsWith('~~/') ||
        !path.replace(/\?raw$/, '').endsWith('.md') ||
        path.includes('..')
    ) {
        throw createError({ status: 400, statusText: 'Bad Request' });
    }

    const cleanPath = path.replace(/\?raw$/, '');
    const absolutePath = `${rootDir}/${cleanPath.slice(3)}`;

    // Confirm resolved path stays within the project root (belt-and-suspenders)
    if (!absolutePath.startsWith(rootDir + '/')) {
        throw createError({ status: 400, statusText: 'Bad Request' });
    }

    const ast = await loadParseEnrichMarkdown(absolutePath);
    if (!ast) {
        throw createError({ status: 404, statusText: 'Not Found' });
    }

    return ast;
});
