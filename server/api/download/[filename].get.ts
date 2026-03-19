import fs from 'fs';
import path from 'path';

import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { getLocale } from '#server/data.ts';
import { rootDir } from '#server/paths.ts';

export default defineEventHandler(async (event: H3Event) => {
    const locale = getLocale(event);
    const db = useDatabase(event);

    const filename = getRouterParam(event, 'filename');

    const baseDir = path.resolve(rootDir, 'locale', locale, 'files');
    const filepath = path.resolve(baseDir, filename ?? '');

    if (!filepath.startsWith(baseDir + path.sep) || !fs.existsSync(filepath)) {
        throw createError({
            statusCode: 404,
            statusText: 'Not Found',
        });
    }

    await db.get(SQL`INSERT INTO downloads (id, locale, filename) VALUES (${ulid()}, ${locale}, ${filename});`);

    setHeader(event, 'Content-Disposition', `attachment; filename="${filename}"`);
    setHeader(event, 'Content-Type', 'application/octet-stream');

    return fs.readFileSync(path.resolve(filepath));
});
