import type { H3Event } from 'h3';

import type { Database } from '~~/server/db.ts';

export default (event: H3Event): Database => {
    return event.context.db;
};
