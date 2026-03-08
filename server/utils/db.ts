import type { H3Event } from 'h3';

import type { Database } from '~~/server/db.ts';

export const useAuditDatabase = (event: H3Event): Database => {
    return event.context.auditDb;
};

export const useDatabase = (event: H3Event): Database => {
    return event.context.db;
};
