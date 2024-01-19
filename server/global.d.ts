import type { LazyDatabase } from './index.ts';
import type { Config } from '../locale/config.ts';

declare global {
    namespace Express {
        export interface Request {
            rawUser: any;
            user: any | null;
            isGranted: (area: string, locale: string) => boolean;
            locales: Record<string, any>;
            db: LazyDatabase;
            isUserAllowedToPost: () => Promise<boolean>;
        }

        export interface Response {
            spa?: boolean;
        }
    }

    var config: Config;
}
