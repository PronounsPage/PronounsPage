import { defineNitroPlugin } from 'nitropack/runtime';

import { MainDatabase, AuditDatabase } from '../db.ts';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook('request', async (event) => {
        event.context.db = new MainDatabase(true);
        event.context.auditDb = new AuditDatabase(true);
    });
    nitroApp.hooks.hook('afterResponse', async (event) => {
        await event.context.db.close();
        await event.context.auditDb.close();
    });
});
