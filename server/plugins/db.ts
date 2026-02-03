import { eventHandler } from 'h3';
import { defineNitroPlugin } from 'nitropack/runtime';

import { MainDatabase, AuditDatabase } from '../db.ts';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.h3App.stack.unshift({
        route: '',
        handler: eventHandler(async (event) => {
            if (!event.context.db) {
                event.context.db = new MainDatabase(true);
                event.context.auditDb = new AuditDatabase(true);
            }
            event.node.res.on('finish', async () => {
                await event.context.db.close();
                await event.context.auditDb.close();
            });
        }),
    });
});
