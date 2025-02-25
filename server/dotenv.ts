import fs from 'node:fs';

import dotenv from 'dotenv';

import { rootDir } from './paths.ts';

let loaded = false;

export default () => {
    if (loaded) {
        return;
    }

    dotenv.config({ path: `${rootDir}/.env` });
    if (process.env.__INCLUDE) {
        dotenv.config({ path: `${rootDir}/${process.env.__INCLUDE}` });
    }

    const publicKeyFile = `${rootDir}/keys/public.pem`;
    process.env.NUXT_PUBLIC_PUBLIC_KEY = fs.existsSync(publicKeyFile)
        ? fs.readFileSync(publicKeyFile, 'utf-8')
        : undefined;

    process.env.NUXT_PUBLIC_CLOUDFRONT = `https://${process.env.AWS_CLOUDFRONT_ID}.cloudfront.net`;

    loaded = true;
};
