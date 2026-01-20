import type { LocaleCode, PermissionAreas } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';
import type { Database } from '~~/server/db.ts';

declare global {
    namespace Express {
        export interface Request {
            rawUser: User | undefined;
            user: User | null;
            isGranted: (area?: PermissionAreas, locale?: LocaleCode) => boolean;
            db: Database;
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
