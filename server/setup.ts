import fs from 'node:fs/promises';

import { rootDir } from './paths.ts';

try {
    process.env.NUXT_PUBLIC_PUBLIC_KEY = await fs.readFile(`${rootDir}/keys/public.pem`, 'utf-8');
} catch (error) {
    console.error(error);
}

process.env.NUXT_PUBLIC_CLOUDFRONT = process.env.S3_PUBLIC_ACCESS;
