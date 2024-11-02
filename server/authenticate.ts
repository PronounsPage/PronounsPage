import type { Request } from 'express';

import type { User } from '../src/user.ts';

import jwt from './jwt.ts';

export default async ({ cookies, headers }: Request): Promise<User | undefined> => {
    if (headers.authorization && headers.authorization.startsWith('Bearer ')) {
        return await jwt.validate<User>(headers.authorization.substring(7));
    }

    if (cookies.token && cookies.token !== 'null') {
        return await jwt.validate<User>(cookies.token);
    }

    return undefined;
};
