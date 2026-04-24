import zlib from 'node:zlib';

import { NoSuchKey } from '@aws-sdk/client-s3';

import { s3, s3BucketParams } from '#server/cloudServices.ts';
import crypto from '#server/crypto.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const files = await readMultipartFormData(event);

    if (!files || files.length !== 1) {
        throw createError({
            statusCode: 400,
            statusText: 'One file expected',
        });
    }

    const contentParts = zlib
        .gunzipSync(files[0].data as zlib.InputType)
        .toString('utf-8')
        .split('\n');
    if (contentParts.length !== 2) {
        throw createError({
            statusCode: 400,
            statusText: 'profile.backup.error.signature',
        });
    }

    const [payload, signature] = contentParts;

    if (!crypto.validate(payload, signature)) {
        throw createError({
            statusCode: 400,
            statusText: 'profile.backup.error.signature',
        });
    }

    const { profiles, images } = JSON.parse(
        Buffer.from(payload, 'base64').toString('utf-8'),
    ) as ProfileExportData;

    for (const [id, sizes] of Object.entries(images)) {
        for (const [size, content] of Object.entries(sizes)) {
            try {
                await s3.headObject({
                    Key: `images/${id}-${size}.png`,
                    ...s3BucketParams,
                });
                continue;
            } catch (error) {
                if (!(error instanceof NoSuchKey)) {
                    throw error;
                }
            }

            await s3.putObject({
                Key: `images/${id}-${size}.png`,
                Body: Buffer.from(content, 'base64'),
                ContentType: 'image/png',
                ACL: 'public-read',
                ...s3BucketParams,
            });
        }
    }

    for (const [locale, profile] of Object.entries(profiles)) {
        await saveProfile(event, locale as LocaleCode, profile);
    }

    return 'OK';
});
