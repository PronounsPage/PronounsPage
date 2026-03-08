import type { LocaleCode, PermissionAreas } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';
import type { Database } from '~~/server/db.ts';

declare global {
    namespace Express {
        interface Request {
            rawUser: User | undefined;
            user: User | null;
            isGranted: (area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode) => boolean;
            db: Database;
            auditDb: Database;
            // TODO: this is redundant to @types/express-session, but somehow Typescript does not pick it up
            session: session.Session & Partial<session.SessionData>;
        }
    }
}

declare module 'express-session' {
    interface SessionData {
        socialRedirect: LocaleCode;
        grant: {
            instance: string;
            client_id?: string;
            client_secret?: string;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            response?: any;
        };
    }
}
