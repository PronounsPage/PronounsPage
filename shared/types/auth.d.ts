// shared/types/auth.d.ts
import type { AuthenticationTransportFuture } from 'nuxt-auth-utils';

declare module '#auth-utils' {
    interface User {
        // Add your own fields
        email?: string;
        id?: string;
    }
}

export interface WebAuthn {
    userId: string;
    id: string;
    publicKey: string;
    counter: number;
    backedUp: boolean;
    transports: AuthenticationTransportFuture[];
    [k: string]: string;
}

export { };
