import type { SessionManager } from 'h3';

import type { Database } from '#server/db.ts';

declare module 'h3' {
    interface H3EventContext {
        db: Database;
        auditDb: Database;
        session: SessionManager;
    }

    interface SessionDataT {
        socialRedirect?: string;
    }
}

export default {};
