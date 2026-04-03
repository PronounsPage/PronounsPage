import type { Database } from '#server/db.ts';
import type { APIVersions } from '#server/utils/public.ts';

declare module 'h3' {
    interface H3EventContext {
        db: Database;
        auditDb: Database;
        apiVersion: APIVersions;
    }
}

export default {};
