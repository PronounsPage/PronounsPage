import { eventHandler } from 'h3';
import { defineNitroPlugin } from 'nitropack/runtime';

import { closeAuditLogConnection } from '../audit.ts';
import { LazyDatabase } from '../db.ts';

import { logBreadcrumb } from '#shared/debug';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.h3App.stack.unshift({
        route: '',
        handler: eventHandler(async (event) => {
            if (!event.context.db) {
                event.context.db = new LazyDatabase(true);
            }
            event.node.res.on('finish', async () => {
                logBreadcrumb('db', 'main & audit db closing: h3 on finish');
                await event.context.db.close();
                await closeAuditLogConnection();
            });
        }),
    });
});
