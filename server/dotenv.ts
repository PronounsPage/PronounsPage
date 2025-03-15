import fs from 'node:fs/promises';

import { rootDir } from './paths.ts';

const publicKeyFile = `${rootDir}/keys/public.pem`;
try {
    process.env.NUXT_PUBLIC_PUBLIC_KEY = await fs.readFile(publicKeyFile, 'utf-8');
} catch (error) {
    console.error(error);
}

process.env.NUXT_PUBLIC_CLOUDFRONT = `https://${process.env.AWS_CLOUDFRONT_ID}.cloudfront.net`;
