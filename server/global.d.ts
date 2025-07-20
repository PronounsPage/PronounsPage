import type { LocaleDescription } from '../locale/locales.ts';

import type { Database } from './db.ts';

import type { PermissionArea } from '~~/shared/helpers.ts';
import type { User } from '~~/shared/user.ts';

declare global {
    type GeneratorFunc<R, Args extends unknown[]> = (...args: Args) => Generator<R>;

    namespace Express {
        export interface Request {
            rawUser: User | undefined;
            user: User | null;
            isGranted: (area?: PermissionArea, locale?: string) => boolean;
            locales: Record<string, LocaleDescription>;
            db: Database;
        }

        export interface Response {
            spa?: boolean;
        }
    }
}

declare module 'express-session' {
    interface SessionData {
        socialRedirect: string;
        grant: {
            instance: string;
            client_id?: string;
            client_secret?: string;
            response?: any;
        };
    }
}
