import { eventHandler } from 'h3';
import { defineNitroPlugin } from 'nitropack/runtime';

import { closeAuditLogConnection } from '../audit.ts';
import { LazyDatabase } from '../db.ts';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.h3App.stack.unshift({
        route: '',
        handler: eventHandler(async (event) => {
            if (!event.context.db) {
                event.context.db = new LazyDatabase();
            }
            event.node.res.on('close', async () => {
                // TODO: waiting 1s is an experiment.
                // maybe the "database is closed" errors come from response already being closed
                // while some query is still running in the background? (missing "await"?)
                // setTimeout(async () => {
                    await event.context.db.close();
                    await closeAuditLogConnection();
                // }, 1000);
            });
        }),
    });
});
